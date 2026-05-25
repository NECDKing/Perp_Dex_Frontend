import { NavLink } from "react-router-dom"

export const HomePage = () => (
    <div className="flex flex-col items-center gap-16 py-16 max-w-2xl text-center">
        <h1 className="text-5xl font-bold tracking-tight">* PERP DEX *</h1>
        <p className="text-zinc-400 text-lg leading-relaxed">
            A decentralized synthetic perpetual futures exchange (margin trading). Open leveraged long or short positions on multi-assets (currently BTC and ETH are supported),
            provide liquidity to earn funding fees, and liquidate at-risk positions to earn liquidation incentive.
            All on-chain, no orderbook, no intermediary.
        </p>
        <div className="flex flex-col gap-3 w-full text-sm text-zinc-300">
            <div className="flex gap-4 p-4 ring-1 ring-zinc-700">
                <span className="text-zinc-500 w-32 text-left shrink-0">Trade</span>
                <span className="text-left">Open and manage leveraged long/short positions. Your margin (USDC) is your collateral.</span>
            </div>
            <div className="flex gap-4 p-4 ring-1 ring-zinc-700">
                <span className="text-zinc-500 w-32 text-left shrink-0">Provide Liquidity / Stake</span>
                <span className="text-left">Stake USDC to back trader positions (counterparty) and earn a share of borrowing fees & traders' loss.</span>
            </div>
            <div className="flex gap-4 p-4 ring-1 ring-zinc-700">
                <span className="text-zinc-500 w-32 text-left shrink-0">Liquidate</span>
                <span className="text-left">Liquidate undercollateralized positions and earn a liquidation incentive ($1-$20).</span>
            </div>
        </div>
        <NavLink
            to="/trade"
            className="px-8 py-3 ring-1 ring-zinc-400 tracking-widest uppercase"
        >
            Launch App
        </NavLink>
    </div>
)
