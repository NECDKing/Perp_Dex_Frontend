import { DataTable } from "./ui/DataTable"
import type { Column } from "./ui/DataTable"
import { useLiquidations } from "../contexts/ProxyContext"
import type { LiquidatedPosition } from "../contexts/ProxyContext"
import { assetSymbol } from "../contexts/AssetContext"

const columns: Column<LiquidatedPosition>[] = [
    {
        header: "User",
        width: "12%",
        render: p => <span className="font-mono text-xs">{p.user.slice(0, 6)}…{p.user.slice(-4)}</span>,
    },
    {
        header: "Liquidator",
        width: "12%",
        render: p => <span className="font-mono text-xs">{p.liquidator.slice(0, 6)}…{p.liquidator.slice(-4)}</span>,
    },
    {
        header: "Asset",
        width: "7%",
        render: p => <span className="font-medium">{assetSymbol(p.asset)}</span>,
    },
    {
        header: "Dir",
        width: "7%",
        render: p => <span className={p.isLong ? "text-green-400" : "text-red-400"}>{p.isLong ? "Long" : "Short"}</span>,
    },
    {
        header: "Size (Token)",
        width: "10%",
        render: p => p.positionInToken.toLocaleString(),
    },
    {
        header: "Avg Price",
        width: "10%",
        render: p => `$${p.averagePrice.toLocaleString()}`,
    },
    {
        header: "Closed PnL",
        width: "12%",
        render: p => <span className={p.traderHasProfit ? "text-green-400" : "text-red-400"}>${p.closedPnl.toLocaleString()}</span>,
    },
    {
        header: "Accrued Charge",
        width: "12%",
        render: p => `$${p.accruedCharge.toLocaleString()}`,
    },
    {
        header: "Liq. Incentive",
        width: "12%",
        render: p => `$${p.liquidationIncentive.toLocaleString()}`,
    },
]

export const RecentLiquidationsForm = () => {
    const liquidations = useLiquidations()

    return (
        <div className="flex flex-col w-full gap-4">
            <DataTable
                columns={columns}
                rows={liquidations}
                getKey={p => `${p.user}-${p.asset.toLowerCase()}-${p.isLong}-${p.closedPnl}`}
                emptyMessage="No Recent Liquidations"
            />
        </div>
    )
}
