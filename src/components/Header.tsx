"use client"
import { ConnectButton } from "@rainbow-me/rainbowkit"
import { NavLink } from "react-router-dom"
import { useAsset, ASSETS } from "../contexts"

const navigations = [
    { label: "Trade", to: "/trade" },
    { label: "Stake", to: "/stake" },
    { label: "Liquidate", to: "/liquidate" },
    { label: "Recent Liquidations", to: "/recent-liquidations" },
]

export const Header = () => {
    const { selectedAsset, setSelectedAsset } = useAsset()
    return (
        <nav className="flex justify-between items-center xl:min-h-[55px]">
            <NavLink to="/" className="text-2xl font-bold">* PERP DEX *</NavLink>
            <div className="relative">
                <select
                    value={selectedAsset.address}
                    onChange={e => setSelectedAsset(ASSETS.find(a => a.address === e.target.value)!)}
                    className="appearance-none bg-black text-zinc-100 text-sm font-medium pl-8 pr-10 py-1.5 border border-zinc-600 rounded-sm cursor-pointer hover:border-zinc-400 focus:outline-none focus:border-zinc-300 transition-colors duration-100"
                >
                    {ASSETS.map(asset => (
                        <option key={asset.address} value={asset.address}>{asset.symbol}</option>
                    ))}
                </select>
                <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 text-xs">▾</span>
            </div>
            <div className="flex justify-between items-center gap-12">    
                {navigations.map(({ label, to }) => (
                    <NavLink
                        key={to}
                        to={to}
                        end
                        className={({ isActive }) => isActive ? "underline underline-offset-4" : "hover:underline hover:underline-offset-4"}
                    >
                        {label}
                    </NavLink>
                ))}
                <ConnectButton label="Sign in | Connect Wallet" />
            </div>
        </nav>
    )
}
