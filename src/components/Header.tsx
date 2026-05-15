"use client"
import { ConnectButton } from "@rainbow-me/rainbowkit"
import { NavLink } from "react-router-dom"

const navigations = [
    { label: "Trade", to: "/trade" },
    { label: "Stake", to: "/stake" },
    { label: "Liquidate", to: "/liquidate" },
    { label: "Recent Liquidations", to: "/recent-liquidations" },
]

export const Header = () => {
    return (
        <nav className="flex justify-between items-center xl:min-h-[55px]">
            <NavLink to="/" className="text-2xl font-bold">* PERP DEX *</NavLink>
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
