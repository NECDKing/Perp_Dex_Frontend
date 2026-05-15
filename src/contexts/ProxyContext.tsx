import { createContext, useContext, useState, useEffect } from "react"
import type { ReactNode } from "react"
import proxyInfo from "../../../perp_proxy_server/deployment/proxy_server_info.json"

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
    isLong: boolean
    positionInToken: number
    pnl: number
    healthRatio: number
}

type ProxyState = {
    tokenPrice: string | null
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
    const [tokenPrice, setTokenPrice]       = useState<string | null>(null)
    const [macros, setMacros]               = useState<Macros | null>(null)
    const [liquidations, setLiquidations]   = useState<LiquidatedPosition[]>([])
    const [atRisk, setAtRisk]               = useState<AtRiskPosition[]>([])

    const applyState = (state: ProxyState) => {
        setTokenPrice(prev      => prev                 !== state.tokenPrice                            ? state.tokenPrice          : prev)
        setMacros(prev          => JSON.stringify(prev) !== JSON.stringify(state.macros)                ? state.macros              : prev)
        setLiquidations(prev    => JSON.stringify(prev) !== JSON.stringify(state.recentLiquidations)    ? state.recentLiquidations  : prev)
        setAtRisk(prev          => JSON.stringify(prev) !== JSON.stringify(state.atRiskPositions)       ? state.atRiskPositions     : prev)
    }

    useEffect(() => {
        // Seed with REST on mount so UI isn't empty before first WS push
        fetch(proxyInfo.rest)
            .then(r => r.json())
            .then((state: ProxyState) => applyState(state))
            .catch(() => {})
        let cancelled = false
        const connect = () => {
            const ws = new WebSocket(proxyInfo.ws)
            ws.onmessage = (e: MessageEvent) => {
                const state = JSON.parse(e.data as string) as ProxyState
                applyState(state)
            }
            ws.onclose = () => { if (!cancelled) setTimeout(connect, 3000) }
            return ws                                                                       
        }
        const ws = connect()
        return () => { cancelled = true; ws.close() }    
    }, [])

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
