import { useMacros } from "../contexts"

const fmt = (raw: number) => raw.toLocaleString(undefined, { maximumFractionDigits: 2 })
const fmtRate = (raw: number) => (raw * 100 * 24 * 365).toPrecision(3) + "%/yr"

export const MacroStrip = () => {
    const macros = useMacros()
    // const currentUnitPrice = useTokenPrice()

    if (!macros) return <div className="w-full bg-black h-8" />
    //Display OI in Token long and short, borrowing rate per dollar and liquidity reward per dollar
    const items_1st_row = [
        { label: "OI Long", value: `$${fmt(macros.protocolOpenInterestLong)}` },
        { label: "OI Short", value: `$${fmt(macros.protocolOpenInterestShort)}` },
        { label: "Liquidity", value: `$${fmt(macros.protocolLiquidityAvailable)}` },
        { label: "Borrowing",   value: fmtRate(macros.borrowingRate) },
        { label: "Staking",     value: fmtRate(macros.liquidityRate) },
        {
            label: macros.balancingRate >= 0 ? "Long Pays Short" : "Short Pays Long", value: fmtRate(Math.abs(macros.balancingRate))
        },   
    ]

    // const items_2nd_row = [
    //     { label: "Max Openable Long", value: `$${fmt(macroComputes.longMaxOpenInToken * Number(currentUnitPrice))}`},
    //     { label: "Max Openable Short", value: `$${fmt(macroComputes.shortMaxOpenInToken * Number(currentUnitPrice))}` },
    //     { label: "Effective Liquidity", value: `$${fmt(macroComputes.protocolEffectiveLiquidity)}` },
    //     { label: "Protocol Level PnL", value: `${macroComputes.protocolLoseMoney? "-" : ""}$${fmt(macroComputes.protocolUnrealizedAbsolutePnl)}` },
    // ]
    
    return (
        <>
        <div className="w-full bg-black text-xs py-1 px-4 flex overflow-x-auto whitespace-nowrap item-center justify-center">
            {items_1st_row.map(({ label, value }) => (
                <span key={label} className="flex gap-1">
                    <span className="text-zinc-400"> |{label}:</span>
                    <span>{value}|</span>
                </span>
            ))}
        </div>
        </>
    )
}
