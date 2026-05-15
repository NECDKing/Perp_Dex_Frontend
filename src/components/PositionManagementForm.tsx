import { useState, useEffect, useMemo } from "react"
import { useAccount, useConfig } from "wagmi"
import { useWriteContract } from "wagmi"
import { waitForTransactionReceipt } from "@wagmi/core"
import { PositionAction } from "./ui/PositionAction"
import { TraderPositionTable } from "./ui/TraderPositionTable"
import type { TraderPosition, TraderPositionQueryResponse } from "./ui/TraderPositionTable"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { PRECISION, tradingManager } from "../backend/constants"
import { position_manager_abi } from "../backend/abis"
import { useTransaction } from "../contexts/TransactionContext"
import { ensureApproval } from "../backend/utils/ensureApproval"

const GET_USER_ACTIVE_POSITIONS_QUERY =
`
  query Query($filter: PositionUpdatedFilter){
    allPositionUpdateds(filter: $filter, orderBy: BLOCK_NUMBER_DESC) {
      nodes {
        user
        isLong
        positionInToken
        averagePrice
        marginPosted
        accruedCharge
        blockNumber
      }
    }
  }
`

const GET_USER_LIQUIDATIONS_QUERY =
`
  query Query($filter: PositionCloseSettlementLogFilter){
    allPositionCloseSettlementLogs(filter: $filter, orderBy: BLOCK_NUMBER_DESC, first: 1) {
      nodes { blockNumber }
    }
  }
`

const fetchGql = async (query: string, filter: object): Promise<unknown> => {
    const res = await fetch('/api/graphql', {
        method: "POST",
        headers: { "Content-type": "application/json" },
        body: JSON.stringify({ query, variables: { filter } })
    })
    return res.json()
}

const useActiveUserTradingPositions = (address: string, setLatestBlock: (b: number) => void): TraderPosition[] => {
    const { data } = useQuery<TraderPositionQueryResponse>({
        queryKey: ['activeUserTradingPositions', address],
        queryFn: () => fetchGql(GET_USER_ACTIVE_POSITIONS_QUERY, { user: { equalTo: address.toLowerCase() } }) as Promise<TraderPositionQueryResponse>,
    })
    const nodes = data?.data.allPositionUpdateds.nodes ?? []

    useEffect(() => {
        if (nodes.length > 0) setLatestBlock(nodes[0].blockNumber)
    }, [data])

    const seen = new Set<boolean>()
    return useMemo(() => nodes
        .filter(item => {
            if (seen.has(item.isLong)) return false; seen.add(item.isLong);
            return true
        })
        .filter(item => Number(item.positionInToken) !== 0)
        .map((item, i) => {
            const scale = 10 ** PRECISION
            return {
                id: i,
                ...item,
                positionInToken: item.positionInToken / scale,
                averagePrice: item.averagePrice / scale,
                marginPosted: item.marginPosted / scale,
                accruedCharge: item.accruedCharge / scale,
            }
        }), [data])
}

const useLiquidationWatcher = (address: string | undefined, latestPositionBlock: number) => {
    const queryClient = useQueryClient()
    useQuery({
        queryKey: ['liquidationWatch', address],
        queryFn: async () => {
            const res = await fetchGql(GET_USER_LIQUIDATIONS_QUERY, { user: { equalTo: address?.toLowerCase() } }) as { data: { allLiquidateds: { nodes: { blockNumber: number }[] } } }
            const latest = res.data.allLiquidateds.nodes[0]
            if (latest && latest.blockNumber > latestPositionBlock) {
                queryClient.invalidateQueries({ queryKey: ['activeUserTradingPositions', address] })
            }
            return res
        },
        enabled: !!address,
        refetchInterval: 2000,
    })
}

export const PositionManagementForm = () => {
    const [selected, setSelected] = useState<number | null>(null)
    const [latestPositionBlock, setLatestPositionBlock] = useState(0)
    const { address, chain } = useAccount()
    const config = useConfig()
    const { isPending, setPending } = useTransaction()
    const { writeContractAsync } = useWriteContract()
    const queryClient = useQueryClient()
    const positionList = useActiveUserTradingPositions(address as string, setLatestPositionBlock)
    useLiquidationWatcher(address, latestPositionBlock)

    const selectedPosition = selected !== null ? positionList.find(p => p.id === selected) : null
    const isLong = selectedPosition?.isLong ?? true

    const handleSelect = (id: number) => {
        setSelected(selected === id ? null : id)
    }

    const invalidatePositions = () => queryClient.invalidateQueries({ queryKey: ['activeUserTradingPositions', address] })

    const handleAddMargin = async (amount: string) => {
        const usd = parseFloat(amount)
        const usdContract = BigInt(Math.round(usd * 10 ** PRECISION))
        if (!usd || !selectedPosition) return
        setPending(true)
        try {
            const approval = await ensureApproval(config, writeContractAsync, address as `0x${string}`, chain, usd)
            if (!approval) return
            const hash = await writeContractAsync({
                abi: position_manager_abi,
                address: tradingManager as `0x${string}`,
                functionName: "addMargin",
                args: [usdContract, isLong],
                account: address,
                chain,
            })
            await waitForTransactionReceipt(config, { hash })
            await invalidatePositions()
        } finally {
            setPending(false)
        }
    }

    const handleWithdrawMargin = async (amount: string) => {
        const usd = parseFloat(amount)
        if (!usd || !selectedPosition) return
        setPending(true)
        try {
            const hash = await writeContractAsync({
                abi: position_manager_abi,
                address: tradingManager as `0x${string}`,
                functionName: "withdrawMargin",
                args: [BigInt(Math.round(usd * 10 ** PRECISION)), isLong],
                account: address,
                chain,
            })
            await waitForTransactionReceipt(config, { hash })
            await invalidatePositions()
        } finally {
            setPending(false)
        }
    }

    const handleClosePosition = async (amount: string) => {
        if (!selectedPosition) return
        const usd = parseFloat(amount)
        setPending(true)
        try {
            const hash = await writeContractAsync({
                abi: position_manager_abi,
                address: tradingManager as `0x${string}`,
                functionName: "closePosition",
                args: usd ? [isLong, BigInt(Math.round(usd * 10 ** PRECISION))] : [isLong],
                account: address,
                chain,
            })
            await waitForTransactionReceipt(config, { hash })
            await invalidatePositions()
        } finally {
            setPending(false)
        }
    }

    return (
        <div className="flex flex-col w-full gap-4">
            <div className="flex gap-4">
                <PositionAction label="Add Margin" onSubmit={handleAddMargin} disabled={isPending || !selectedPosition} />
                <PositionAction label="Withdraw Margin" onSubmit={handleWithdrawMargin} disabled={isPending || !selectedPosition} />
                <PositionAction label="Close Position" placeholder="Amount (USD) / empty for full close" onSubmit={handleClosePosition} disabled={isPending || !selectedPosition} />
            </div>
            <TraderPositionTable
                positions={positionList}
                selectedId={selected}
                onSelect={handleSelect}
            />
        </div>
    )
}
