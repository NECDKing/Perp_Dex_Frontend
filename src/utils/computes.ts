// Constants matching PerpTypes.sol
const LIQUIDATION_REWARD_FACTOR = 0.2   // 20%
const MAX_LIQUIDATION_REWARD    = 20    // USD
const MIN_LIQUIDATION_REWARD    = 1     // USD
const RISKY_ADVERSARIAL_PRICE_SHIFT = 5;

export const computeLiquidationIncentive = (positionInToken: number): number => {
    const raw = LIQUIDATION_REWARD_FACTOR * positionInToken
    return Math.min(Math.max(raw, MIN_LIQUIDATION_REWARD), MAX_LIQUIDATION_REWARD)
}

export const computeLiquidationPrice = (
    positionInToken: number,
    marginUsd: number,
    averagePrice: number,
    isLong: boolean
): number | null => {
    if (positionInToken <= 0 || marginUsd <= 0 || averagePrice <= 0) return null
    const incentive = computeLiquidationIncentive(positionInToken)
    const maxLoss = marginUsd - incentive - RISKY_ADVERSARIAL_PRICE_SHIFT * positionInToken
    const priceDelta = maxLoss / positionInToken
    if (isLong) {
        return Math.max(averagePrice - priceDelta, 0)
    } else {
        return Math.max(averagePrice + priceDelta, 0)
    }
}
