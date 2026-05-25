import { useAccount, useConfig } from "wagmi"
import { useWriteContract } from "wagmi"
import { waitForTransactionReceipt } from "@wagmi/core"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { PositionAction } from "./ui/PositionAction"
import { liquidity_manager_abi } from "../backend/abis"
import { liquidityManager, PRECISION } from "../backend/constants"
import { useTransaction, parseTransactionError } from "../contexts/TransactionContext"
import { ensureApproval } from "../backend/utils/ensureApproval"
import { useAsset } from "../contexts/AssetContext"
import { useMacros } from "../contexts"

const GET_DEPOSITS = `
  query($filter: LiquidityDepositedFilter) {
    allLiquidityDepositeds(filter: $filter, orderBy: BLOCK_NUMBER_DESC) {
      nodes { user asset delta updatedTokenStaked blockNumber }
    }
  }
`

const GET_WITHDRAWALS = `
  query($filter: LiquidityWithdrawnFilter) {
    allLiquidityWithdrawns(filter: $filter, orderBy: BLOCK_NUMBER_DESC) {
      nodes { user asset requested stakeReduced updatedTokenStaked blockNumber }
    }
  }
`

type LiquidityNode = { updatedTokenStaked: number, blockNumber: number }

const fetchGql = async (query: string, filter: object): Promise<LiquidityNode[]> => {
    const res = await fetch(import.meta.env.VITE_GRAPHQL_URL, {
        method: "POST",
        headers: { "Content-type": "application/json" },
        body: JSON.stringify({ query, variables: { filter } })
    })
    const json = await res.json()
    const data = json.data
    const key = Object.keys(data)[0]
    return data[key].nodes
}

const useLiquidityPosition = (address: string | undefined, assetAddress: string): number => {
    const filter = { user: { equalTo: address?.toLowerCase() }, asset: { equalTo: assetAddress.toLowerCase() } }
    const { data: deposits } = useQuery<LiquidityNode[]>({
        queryKey: ['liquidityDeposits', address, assetAddress],
        queryFn: () => fetchGql(GET_DEPOSITS, filter),
        enabled: !!address,
    })
    const { data: withdrawals } = useQuery<LiquidityNode[]>({
        queryKey: ['liquidityWithdrawals', address, assetAddress],
        queryFn: () => fetchGql(GET_WITHDRAWALS, filter),
        enabled: !!address,
    })

    const all = [...(deposits ?? []), ...(withdrawals ?? [])]
    if (all.length === 0) return 0
    const latest = all.sort((a, b) => b.blockNumber - a.blockNumber)[0]
    return latest.updatedTokenStaked / 10 ** PRECISION
}

export const LiquidityManagementForm = () => {
    const { address, chain } = useAccount()
    const config = useConfig()
    const { isPending, setPending, setError } = useTransaction()
    const { writeContractAsync } = useWriteContract()
    const queryClient = useQueryClient()
    const { selectedAsset } = useAsset()
    const macros = useMacros()
    const tokenStaked = useLiquidityPosition(address, selectedAsset.address)

    const invalidateLiquidity = () => setTimeout(() => {
        queryClient.invalidateQueries({ queryKey: ['liquidityDeposits', address, selectedAsset.address] })
        queryClient.invalidateQueries({ queryKey: ['liquidityWithdrawals', address, selectedAsset.address] })
    }, parseInt(import.meta.env.VITE_INDEXER_SYNC_DELAY_MS))

    const handleDeposit = async (amount: string) => {
        const usd = parseFloat(amount)
        if (!usd || !address) return
        setPending(true)
        try {
            const approval = await ensureApproval(config, writeContractAsync, address, chain, usd)
            if (!approval) return
            const hash = await writeContractAsync({
                abi: liquidity_manager_abi,
                address: liquidityManager as `0x${string}`,
                functionName: "deposit",
                args: [selectedAsset.address, BigInt(Math.round(usd * 10 ** PRECISION))],
                account: address,
                chain,
            })
            await waitForTransactionReceipt(config, { hash })
            invalidateLiquidity()
        } catch (err) {
            setError(parseTransactionError(err))
        } finally {
            setPending(false)
        }
    }

    const handleWithdraw = async (amount: string) => {
        const usd = parseFloat(amount)
        if (!usd || !address) return
        setPending(true)
        try {
            const hash = await writeContractAsync({
                abi: liquidity_manager_abi,
                address: liquidityManager as `0x${string}`,
                functionName: "withdraw",
                args: [selectedAsset.address, BigInt(Math.round(usd * 10 ** PRECISION))],
                account: address,
                chain,
            })
            await waitForTransactionReceipt(config, { hash })
            invalidateLiquidity()
        } catch (err) {
            setError(parseTransactionError(err))
        } finally {
            setPending(false)
        }
    }

    return (
        <div className="flex flex-col w-full gap-4 justify-center items-center">
            <div className="flex flex-col items-center gap-4 p-6 bg-zinc-900 rounded-sm">
                <div className="flex gap-4">
                    <PositionAction label="Deposit" onSubmit={handleDeposit} disabled={isPending || !address} />
                    <PositionAction label="Withdraw" onSubmit={handleWithdraw} disabled={isPending || !address} />
                </div>
                <span className="text-4xl font-bold">
                    Deposited: ${tokenStaked.toLocaleString()}
                </span>
                {macros && (
                    <span className="text-sm text-gray-400">
                        Max withdrawable: ${macros.protocolMaxLiquidityWithdraw.toLocaleString()}
                    </span>
                )}
            </div>
        </div>
    )
}
