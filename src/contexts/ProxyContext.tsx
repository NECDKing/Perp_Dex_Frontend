import { createContext, useContext, useState, useEffect } from "react"
import type { ReactNode } from "react"
import { useAsset } from "./AssetContext"

const PROXY_REST_URL = import.meta.env.VITE_PROXY_REST_URL as string
const PROXY_WS_URL   = import.meta.env.VITE_PROXY_WS_URL   as string

// ── Types (mirrors perp_proxy_server/src/types) ───────────────────────────────

export interface Macros {
    protocolLoseMoney: boolean
    protocolUnrealizedAbsolutePnl: number
    protocolRiskIsLong: boolean
    protocolOpenInterestInTokenNetted: number
    protocolPotentialOutflow: number
    protocolEffectiveLiquidity: number
    protocolOutflowCoverageRatio: number
    borrowingRate: number
    liquidityRate: number
    balancingRate: number
    borrowingRateIndexDelta: number
    liquidityIndexDelta: number
    balancingRateIndexDelta: number
    longMaxOpenInToken: number
    shortMaxOpenInToken: number
    protocolMaxLiquidityWithdraw: number

    protocolOpenInterestLongInToken: number
    protocolOpenInterestShortInToken: number
    protocolOpenInterestLong: number
    protocolOpenInterestShort: number
    protocolLiquidityAvailable: number
    cumulativeBorrowingRateIndex: number
    cumulativeBalancingRateIndex: number
    cumulaltiveLiquiudityIndex: number
    lastFundingIndiciesUpdateTimestamp: number
}

export type LiquidatedPosition = {
    user: string
    liquidator: string
    asset: string
    isLong: boolean
    positionInToken: number
    averagePrice: number
    closedPnl: number
    traderHasProfit: boolean
    accruedCharge: number
    liquidationIncentive: number
}

export type AtRiskPosition = {
    user: string
    asset: string
    isLong: boolean
    positionInToken: number
    averagePrice: number
    marginPosted: number
    pnl: number
    liquidationPrice: number
    liquidationIncentive: number
}

type AssetState = {
    tokenPrice: number | null
    macros: Macros | null
    recentLiquidations: LiquidatedPosition[]
    atRiskPositions: AtRiskPosition[]
}

// ── Contexts ──────────────────────────────────────────────────────────────────

const TokenPriceContext    = createContext<string | null>(null)
const MacrosContext        = createContext<Macros | null>(null)
const LiquidationsContext  = createContext<LiquidatedPosition[]>([])
const AtRiskContext        = createContext<AtRiskPosition[]>([])

export const useTokenPrice   = () => useContext(TokenPriceContext)
export const useMacros       = () => useContext(MacrosContext)
export const useLiquidations = () => useContext(LiquidationsContext)
export const useAtRisk       = () => useContext(AtRiskContext)

// ── Provider ──────────────────────────────────────────────────────────────────

export const ProxyProvider = ({ children }: { children: ReactNode }) => {
    const { selectedAsset } = useAsset()
    const [tokenPrice, setTokenPrice]       = useState<string | null>(null)
    const [macros, setMacros]               = useState<Macros | null>(null)
    const [liquidations, setLiquidations]   = useState<LiquidatedPosition[]>([])
    const [atRisk, setAtRisk]               = useState<AtRiskPosition[]>([])

    const applyState = (state: AssetState) => {
        setTokenPrice(prev      => {
            const next = state.tokenPrice != null ? String(state.tokenPrice) : null
            return prev !== next ? next : prev
        })
        setMacros(prev          => JSON.stringify(prev) !== JSON.stringify(state.macros)                ? state.macros              : prev)
        setLiquidations(prev    => JSON.stringify(prev) !== JSON.stringify(state.recentLiquidations)    ? state.recentLiquidations  : prev)
        setAtRisk(prev          => JSON.stringify(prev) !== JSON.stringify(state.atRiskPositions)       ? state.atRiskPositions     : prev)
    }

    useEffect(() => {
        // Reset state immediately so stale data from the previous asset isn't shown
        setTokenPrice(null)
        setMacros(null)

        // Seed with REST on asset change so UI isn't empty before first WS push
        fetch(`${PROXY_REST_URL}?asset=${selectedAsset.address}`)
            .then(r => r.json())
            .then((state: AssetState) => applyState(state))
            .catch(() => {})

        let cancelled = false
        const connect = () => {
            const ws = new WebSocket(PROXY_WS_URL)
            ws.onopen = () => {
                ws.send(JSON.stringify({ asset: selectedAsset.address }))
            }
            ws.onmessage = (e: MessageEvent) => {
                const state = JSON.parse(e.data as string) as AssetState
                applyState(state)
            }
            ws.onclose = () => { if (!cancelled) setTimeout(connect, 3000) }
            return ws
        }
        const ws = connect()
        return () => { cancelled = true; ws.close() }
    }, [selectedAsset.address])

    return (
        <TokenPriceContext.Provider value={tokenPrice}>
            <MacrosContext.Provider value={macros}>
                    <LiquidationsContext.Provider value={liquidations}>
                        <AtRiskContext.Provider value={atRisk}>
                            {children}
                        </AtRiskContext.Provider>
                    </LiquidationsContext.Provider>
            </MacrosContext.Provider>
        </TokenPriceContext.Provider>
    )
}
