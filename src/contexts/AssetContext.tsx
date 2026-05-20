import { createContext, useContext, useState } from "react"
import type { ReactNode } from "react"
import addresses from "../../../foundry_perp_margin_trader/deployment/addresses.json"

// ── Asset list built from deployment JSON ─────────────────────────────────────

export type AssetEntry = { symbol: string; address: `0x${string}` }

export const ASSETS: AssetEntry[] = Object.entries(addresses)
    .filter(([, v]) => typeof v === "object" && v !== null && "asset" in v)
    .map(([symbol, v]) => ({ symbol, address: (v as { asset: string }).asset as `0x${string}` }))

// Lookup symbol by asset address (lowercased)
const symbolByAddress: Record<string, string> = Object.fromEntries(
    ASSETS.map(a => [a.address.toLowerCase(), a.symbol])
)
export const assetSymbol = (address: string): string =>
    symbolByAddress[address.toLowerCase()] ?? `${address.slice(0, 6)}…${address.slice(-4)}`

// ── Context ───────────────────────────────────────────────────────────────────

type AssetContextType = {
    selectedAsset: AssetEntry
    setSelectedAsset: (asset: AssetEntry) => void
}

const AssetContext = createContext<AssetContextType>({
    selectedAsset: ASSETS[0],
    setSelectedAsset: () => {},
})

export const useAsset = () => useContext(AssetContext)

// ── Provider ──────────────────────────────────────────────────────────────────

export const AssetProvider = ({ children }: { children: ReactNode }) => {
    const [selectedAsset, setSelectedAsset] = useState<AssetEntry>(ASSETS[0])
    return (
        <AssetContext.Provider value={{ selectedAsset, setSelectedAsset }}>
            {children}
        </AssetContext.Provider>
    )
}
