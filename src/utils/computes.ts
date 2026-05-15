// Constants matching PerpTypes.sol
const LIQUIDATION_REWARD_FACTOR = 0.2   // 20%
const MAX_LIQUIDATION_REWARD    = 20    // USD
const MIN_LIQUIDATION_REWARD    = 1     // USD
const RISKY_ADVERSARIAL_PRICE_SHIFT = 5;

export const computeLiquidationIncentive = (positionInToken: number): number => {
    const raw = LIQUIDATION_REWARD_FACTOR * positionInToken
    return Math.min(Math.max(raw, MIN_LIQUIDATION_REWARD), MAX_LIQUIDATION_REWARD)
}

// Mirrors computePositionLiquidationPrice in PerpMathAndUtil.sol.
// At open: accruedCharge = 0, pnl = 0, so outflowExcludeLoss = incentive only.
// maxLossATolerable = margin - incentive (assuming margin > incentive, else 0)
// priceDelta = maxLossATolerable / positionInToken
// long: liquidationPrice = averagePrice - priceDelta
// short: liquidationPrice = averagePrice + priceDelta
export const computeOpenLiquidationPrice = (
    positionUsd: number,
    marginUsd: number,
    currentPrice: number,
    isLong: boolean
): number | null => {
    if (positionUsd <= 0 || marginUsd <= 0 || currentPrice <= 0) return null
    const positionInToken = positionUsd / currentPrice
    const incentive = computeLiquidationIncentive(positionInToken)
    const maxLoss = marginUsd - incentive - RISKY_ADVERSARIAL_PRICE_SHIFT * positionInToken
    const priceDelta = Math.max(maxLoss / positionInToken, 0)
    if (isLong) {
        return Math.max(currentPrice - priceDelta, 0)
    } else {
        return Math.max(currentPrice + priceDelta, 0)
    }
}
