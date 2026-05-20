// need to import and export
import artifact_deployed_address from '../../../../foundry_perp_margin_trader/deployment/addresses.json'
export const liquidityManager = artifact_deployed_address.liquidityManager
export const tradingManager = artifact_deployed_address.tradingManager
export const stablecoin = artifact_deployed_address.stablecoin
export const perpState = artifact_deployed_address.perpState
export const PRECISION = 18
export const TOKEN_PRECISIONS = {"BTC": 8, "ETH": 18} as const

// priceFeed address keyed by asset address (lowercased)
export const priceFeedByAsset: Record<string, `0x${string}`> = Object.fromEntries(
    Object.values(artifact_deployed_address)
        .filter((v): v is { asset: string; priceFeed: string } => typeof v === "object" && v !== null && "asset" in v && "priceFeed" in v)
        .map(v => [v.asset.toLowerCase(), v.priceFeed as `0x${string}`])
)