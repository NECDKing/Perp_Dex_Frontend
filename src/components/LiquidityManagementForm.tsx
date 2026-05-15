import { useAccount, useConfig } from "wagmi"
import { useWriteContract } from "wagmi"
import { waitForTransactionReceipt } from "@wagmi/core"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { PositionAction } from "./ui/PositionAction"
import { liquidity_manager_abi } from "../backend/abis"
import { liquidityManager, PRECISION } from "../backend/constants"
import { useTransaction } from "../contexts/TransactionContext"
import { ensureApproval } from "../backend/utils/ensureApproval"

const GET_DEPOSITS = `
  query($filter: LiquidityDepositedFilter) {
    allLiquidityDepositeds(filter: $filter, orderBy: BLOCK_NUMBER_DESC) {
      nodes { user delta updatedTokenStaked blockNumber }
    }
  }
`

const GET_WITHDRAWALS = `
  query($filter: LiquidityWithdrawnFilter) {
    allLiquidityWithdrawns(filter: $filter, orderBy: BLOCK_NUMBER_DESC) {
      nodes { user requested stakeReduced updatedTokenStaked blockNumber }
    }
  }
`

type LiquidityNode = { updatedTokenStaked: number, blockNumber: number }

const fetchGql = async (query: string, filter: object): Promise<LiquidityNode[]> => {
    const res = await fetch('/api/graphql', {
        method: "POST",
        headers: { "Content-type": "application/json" },
        body: JSON.stringify({ query, variables: { filter } })
    })
    const json = await res.json()
    const data = json.data
    const key = Object.keys(data)[0]
    return data[key].nodes
}

const useLiquidityPosition = (address: string | undefined): number => {
    const userFilter = { user: { equalTo: address?.toLowerCase() } }
    const { data: deposits } = useQuery<LiquidityNode[]>({
        queryKey: ['liquidityDeposits', address],
        queryFn: () => fetchGql(GET_DEPOSITS, userFilter),
        enabled: !!address,
    })
    const { data: withdrawals } = useQuery<LiquidityNode[]>({
        queryKey: ['liquidityWithdrawals', address],
        queryFn: () => fetchGql(GET_WITHDRAWALS, userFilter),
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
    const { isPending, setPending } = useTransaction()
    const { writeContractAsync } = useWriteContract()
    const queryClient = useQueryClient()
    const tokenStaked = useLiquidityPosition(address)

    const invalidateLiquidity = () => queryClient.invalidateQueries({ queryKey: ['liquidityDeposits', address] }).then(() =>
        queryClient.invalidateQueries({ queryKey: ['liquidityWithdrawals', address] })
    )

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
                args: [BigInt(Math.round(usd * 10 ** PRECISION))],
                account: address,
                chain,
            })
            await waitForTransactionReceipt(config, { hash })
            await invalidateLiquidity()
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
                args: [BigInt(Math.round(usd * 10 ** PRECISION))],
                account: address,
                chain,
            })
            await waitForTransactionReceipt(config, { hash })
            await invalidateLiquidity()
        } finally {
            setPending(false)
        }
    }

    return (
        <div className="flex flex-col w-full gap-4 justify-center items-center">
            <div className="flex gap-4 ">
                <PositionAction label="Deposit" onSubmit={handleDeposit} disabled={isPending || !address} />
                <PositionAction label="Withdraw" onSubmit={handleWithdraw} disabled={isPending || !address} />
            </div>
            <span className="text-4xl font-bold">
                Deposited: ${tokenStaked.toLocaleString()}
            </span>
        </div>
    )
}
