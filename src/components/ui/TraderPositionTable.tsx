import { DataTable } from "./DataTable"
import type { Column } from "./DataTable"

export type TraderPosition = {
    id: number
    user: string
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

const columns: Column<TraderPosition>[] = [
    {
        header: "Dir",
        width: "10%",
        render: p => <span className={p.isLong ? "text-green-400" : "text-red-400"}>{p.isLong ? "Long" : "Short"}</span>,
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
        header: "Average Entry Price",
        width: "14%",
        render: p => `$${p.averagePrice.toLocaleString()}`,
    },
    {
        header: "Margin Posted",
        width: "14%",
        render: p => `$${p.marginPosted.toLocaleString()}`,
    },
]

type Props = {
    positions: TraderPosition[]
    selectedId: number | null
    onSelect: (id: number) => void
}

export const TraderPositionTable = ({ positions, selectedId, onSelect }: Props) => (
    <DataTable
        columns={columns}
        rows={positions}
        getKey={p => p.id}
        selectedKey={selectedId}
        onSelect={p => onSelect(p.id)}
        emptyMessage="You have No Positions Outstanding"
    />
)
