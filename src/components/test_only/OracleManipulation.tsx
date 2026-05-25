import { useReadContract, useWriteContract, useAccount, useConfig } from "wagmi"
import { waitForTransactionReceipt } from "@wagmi/core"
import { anvil } from "wagmi/chains"
import { chainlink_abi } from "../../backend/abis"
import { priceFeedByAsset, TOKEN_PRECISIONS } from "../../backend/constants"
import { useAsset } from "../../contexts/AssetContext"



export const OracleManipulation = () => {
    const { writeContractAsync } = useWriteContract()
    const { address } = useAccount()
    const config = useConfig()
    const { selectedAsset } = useAsset()
    const priceFeed = priceFeedByAsset[selectedAsset.address.toLowerCase()]
    const STEP = BigInt(5 * 10 ** TOKEN_PRECISIONS[selectedAsset.symbol as keyof typeof TOKEN_PRECISIONS])

    const { data: currentPrice, refetch } = useReadContract({
        abi: chainlink_abi,
        address: priceFeed,
        functionName: "latestAnswer",
        chainId: anvil.id,
    })

    const update = async (delta: bigint) => {
        const base = typeof currentPrice === "bigint" ? currentPrice : 0n
        const hash = await writeContractAsync({
            abi: chainlink_abi,
            address: priceFeed,
            functionName: "updateAnswer",
            args: [base + delta],
            account: address,
            chain: anvil,
        })
        await waitForTransactionReceipt(config, { hash })
        await refetch()
    }

    const price = typeof currentPrice === "bigint"
        ? Number(currentPrice) / 10 ** TOKEN_PRECISIONS[selectedAsset.symbol as keyof typeof TOKEN_PRECISIONS]
        : null

    return (
        <div className="flex gap-2 items-center">
            <span className="text-sm">{selectedAsset.symbol} Price: ${price ?? "..."}</span>
            <button onClick={() => update(STEP)}>+$5</button>
            <button onClick={() => update(-STEP)}>-$5</button>
        </div>
    )
}
