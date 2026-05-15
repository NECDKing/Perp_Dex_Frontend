import { useState } from "react"
import { useAccount, useConfig } from "wagmi"
import { useWriteContract } from "wagmi"
import { waitForTransactionReceipt } from "@wagmi/core"
import { DataTable } from "./ui/DataTable"
import type { Column } from "./ui/DataTable"
import { useAtRisk } from "../contexts/ProxyContext"
import type { AtRiskPosition } from "../contexts/ProxyContext"
import { useTransaction } from "../contexts/TransactionContext"
import { position_manager_abi } from "../backend/abis"
import { tradingManager } from "../backend/constants"

const columns: Column<AtRiskPosition>[] = [
    {
        header: "User",
        width: "20%",
        render: p => <span className="font-mono text-xs">{p.user.slice(0, 6)}…{p.user.slice(-4)}</span>,
    },
    {
        header: "Dir",
        width: "10%",
        render: p => <span className={p.isLong ? "text-green-400" : "text-red-400"}>{p.isLong ? "Long" : "Short"}</span>,
    },
    {
        header: "Size (Token)",
        width: "15%",
        render: p => p.positionInToken.toLocaleString(),
    },
    {
        header: "Unrealized PnL",
        width: "20%",
        render: p => <span className={p.pnl >= 0 ? "text-green-400" : "text-red-400"}>${p.pnl.toLocaleString()}</span>,
    },
    {
        header: "Health Ratio",
        width: "15%",
        render: p => <span className="text-yellow-400">{p.healthRatio.toFixed(3)}</span>,
    },
]

type ActionSlotProps = { onLiquidate: () => void; disabled: boolean }

type Props = {
    actionSlot?: (props: ActionSlotProps) => React.ReactNode
}

export const AtRiskPositionManagementForm = ({ actionSlot }: Props) => {
    const [selectedKey, setSelectedKey] = useState<string | null>(null)
    const { address, chain } = useAccount()
    const config = useConfig()
    const { isPending, setPending } = useTransaction()
    const { writeContractAsync } = useWriteContract()
    const positions = useAtRisk()

    const selectedPosition = selectedKey
        ? positions.find(p => `${p.user}-${p.isLong}` === selectedKey) ?? null
        : null

    const handleSelect = (p: AtRiskPosition) => {
        const key = `${p.user}-${p.isLong}`
        setSelectedKey(prev => prev === key ? null : key)
    }

    const handleLiquidate = async () => {
        if (!selectedPosition) return
        setPending(true)
        try {
            const hash = await writeContractAsync({
                abi: position_manager_abi,
                address: tradingManager as `0x${string}`,
                functionName: "liquidatePosition",
                args: [selectedPosition.user as `0x${string}`, selectedPosition.isLong],
                account: address,
                chain,
            })
            await waitForTransactionReceipt(config, { hash })
            setSelectedKey(null)
        } finally {
            setPending(false)
        }
    }

    return (
        <div className="flex flex-col w-full gap-4">
            {actionSlot?.({ onLiquidate: handleLiquidate, disabled: isPending || !selectedPosition })}
            <DataTable
                columns={columns}
                rows={positions}
                getKey={p => `${p.user}-${p.isLong}`}
                selectedKey={selectedKey}
                onSelect={handleSelect}
                emptyMessage="No At-Risk Positions"
            />
        </div>
    )
}
