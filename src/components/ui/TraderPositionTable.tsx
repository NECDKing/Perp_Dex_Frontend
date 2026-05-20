import { DataTable } from "./DataTable"
import type { Column } from "./DataTable"
import { assetSymbol } from "../../contexts/AssetContext"
import { useTokenPrice } from "../../contexts"
import { computeLiquidationPrice } from "../../utils/computes"

export type TraderPosition = {
    id: number
    user: string
    asset: string
    isLong: boolean
    positionInToken: number
    averagePrice: number
    marginPosted: number
    accruedCharge: number
    blockNumber: number
}

export type TraderPositionQueryResponse = {
    data: {
        allPositionUpdateds: {
            nodes: Omit<TraderPosition, "id">[]
        }
    }
}

type Props = {
    positions: TraderPosition[]
    selectedId: number | null
    onSelect: (id: number) => void
}

export const TraderPositionTable = ({ positions, selectedId, onSelect }: Props) => {
    const tokenPriceStr = useTokenPrice()
    const currentPrice = tokenPriceStr !== null ? parseFloat(tokenPriceStr) : null

    const columns: Column<TraderPosition>[] = [
        {
            header: "Dir",
            width: "10%",
            render: p => <span className={p.isLong ? "text-green-400" : "text-red-400"}>{p.isLong ? "Long" : "Short"}</span>,
        },
        {
            header: "Asset",
            width: "10%",
            render: p => <span className="font-medium">{assetSymbol(p.asset)}</span>,
        },
        {
            header: "Position",
            width: "10%",
            render: p => `$${(p.positionInToken * p.averagePrice).toLocaleString()}`,
        },
        {
            header: "Token Amt",
            width: "12%",
            render: p => p.positionInToken.toLocaleString(),
        },
        {
            header: "Avg Entry Price",
            width: "14%",
            render: p => `$${p.averagePrice.toLocaleString()}`,
        },
        {
            header: "PnL",
            width: "10%",
            render: p => {
                if (currentPrice === null) return "N/A"
                const pnl = (currentPrice - p.averagePrice) * p.positionInToken
                return `$${pnl.toLocaleString()}`
            },
        },
        {
            header: "Margin",
            width: "14%",
            render: p => `$${p.marginPosted.toLocaleString()}`,
        },
        {
            header: "Liq. Price",
            width: "14%",
            render: p => {
                const liq = computeLiquidationPrice(p.positionInToken, p.marginPosted, p.averagePrice, p.isLong)
                return liq !== null ? `$${liq.toLocaleString()}` : "N/A"
            },
        },
    ]

    return (
        <DataTable
            columns={columns}
            rows={positions}
            getKey={p => p.id}
            selectedKey={selectedId}
            onSelect={p => onSelect(p.id)}
            emptyMessage="You have No Positions Outstanding"
        />
    )
}
