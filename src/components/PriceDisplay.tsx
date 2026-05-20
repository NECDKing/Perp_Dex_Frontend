import { useTokenPrice } from "../contexts/ProxyContext"
import { useAsset } from "../contexts/AssetContext"

export const PriceDisplay = () => {
    const price = useTokenPrice()
    const { selectedAsset } = useAsset()

    return (
        <div className="flex flex-col w-1/2 items-center justify-center p-1">
            <span className="text-6xl font-bold">
                {price != null ? Number(price).toFixed(2) : "—"}
            </span>
            <span className="text-xs text-zinc-400 tracking-widest uppercase">*** {selectedAsset.symbol}USDC Current Price ***</span>
        </div>
    )
}
