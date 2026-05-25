import { useState } from "react"
import { useAccount, useConfig } from "wagmi"
import { useWriteContract } from "wagmi"
import { waitForTransactionReceipt } from "@wagmi/core"
import { DataTable } from "./ui/DataTable"
import type { Column } from "./ui/DataTable"
import { useAtRisk } from "../contexts/ProxyContext"
import type { AtRiskPosition } from "../contexts/ProxyContext"
import { useTransaction, parseTransactionError } from "../contexts/TransactionContext"
import { position_manager_abi } from "../backend/abis"
import { tradingManager } from "../backend/constants"
import { assetSymbol } from "../contexts/AssetContext"

const columns: Column<AtRiskPosition>[] = [
    {
        header: "User",
        width: "12%",
        render: p => <span className="font-mono text-xs">{p.user.slice(0, 6)}…{p.user.slice(-4)}</span>,
    },
    {
        header: "Asset",
        width: "8%",
        render: p => <span className="font-medium">{assetSymbol(p.asset)}</span>,
    },
    {
        header: "Dir",
        width: "6%",
        render: p => <span className={p.isLong ? "text-green-400" : "text-red-400"}>{p.isLong ? "Long" : "Short"}</span>,
    },
    {
        header: "Position",
        width: "10%",
        render: p => `$${(p.positionInToken * p.averagePrice).toLocaleString()}`,
    },
    {
        header: "Token Amt",
        width: "10%",
        render: p => p.positionInToken.toLocaleString(),
    },
    {
        header: "Avg Entry Price",
        width: "12%",
        render: p => `$${p.averagePrice.toLocaleString()}`,
    },
    {
        header: "Margin",
        width: "10%",
        render: p => `$${p.marginPosted.toLocaleString()}`,
    },
    {
        header: "PnL",
        width: "10%",
        render: p => <span className={p.pnl >= 0 ? "text-green-400" : "text-red-400"}>${p.pnl.toLocaleString()}</span>,
    },
    {
        header: "Liq. Price",
        width: "12%",
        render: p => <span className="text-yellow-400">${p.liquidationPrice.toFixed(2)}</span>,
    },
    {
        header: "Liq. Incentive",
        width: "10%",
        render: p => <span className="text-yellow-400">${p.liquidationIncentive.toLocaleString()}</span>,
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
    const { isPending, setPending, setError } = useTransaction()
    const { writeContractAsync } = useWriteContract()
    const positions = useAtRisk()

    // Key includes asset so positions across assets are uniquely selectable
    const selectedPosition = selectedKey
        ? positions.find(p => `${p.user}-${p.asset.toLowerCase()}-${p.isLong}` === selectedKey) ?? null
        : null

    const handleSelect = (p: AtRiskPosition) => {
        const key = `${p.user}-${p.asset.toLowerCase()}-${p.isLong}`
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
                args: [selectedPosition.asset as `0x${string}`, selectedPosition.user as `0x${string}`, selectedPosition.isLong],
                account: address,
                chain,
            })
            await waitForTransactionReceipt(config, { hash })
            setSelectedKey(null)
        } catch (err) {
            setError(parseTransactionError(err))
        } finally {
            setPending(false)
        }
    }

    return (
        <div className="flex flex-col w-full gap-4">
            <div className="flex, flex-row">
            {actionSlot?.({ onLiquidate: handleLiquidate, disabled: isPending || !selectedPosition })}
            </div>
            <DataTable
                columns={columns}
                rows={positions}
                getKey={p => `${p.user}-${p.asset.toLowerCase()}-${p.isLong}`}
                selectedKey={selectedKey}
                onSelect={handleSelect}
                emptyMessage="No At-Risk Positions"
            />
        </div>
    )
}
