import type { Config } from "wagmi"
import type { WriteContractParameters } from "@wagmi/core"
import type { Chain } from "viem"
import { readContract, waitForTransactionReceipt } from "@wagmi/core"
import { stablecoin_abi } from "../abis"
import { stablecoin, perpState } from "../constants"

type WriteContractAsync = (args: WriteContractParameters) => Promise<`0x${string}`>

export const ensureApproval = async (
    config: Config,
    writeContractAsync: WriteContractAsync,
    address: `0x${string}`,
    chain: Chain | undefined,
    amountUsd: number,
): Promise<{ decimals: number, balanceHuman: number } | null> => {
    const stablecoinAddress = stablecoin as `0x${string}`

    const decimals = Number(await readContract(config, { abi: stablecoin_abi, address: stablecoinAddress, functionName: "decimals", authorizationList: undefined }) as bigint)
    const allowanceHuman = Number(await readContract(config, { abi: stablecoin_abi, address: stablecoinAddress, functionName: "allowance", args: [address, perpState as `0x${string}`], authorizationList: undefined }) as bigint) / 10 ** decimals
    const balanceHuman = Number(await readContract(config, { abi: stablecoin_abi, address: stablecoinAddress, functionName: "balanceOf", args: [address], authorizationList: undefined }) as bigint) / 10 ** decimals

    if (balanceHuman < amountUsd) {
        alert("Insufficient account balance")
        return null
    }

    if (allowanceHuman < amountUsd) {
        const marginToken = BigInt(Math.round(amountUsd * 10 ** decimals))
        const approveHash = await writeContractAsync({
            abi: stablecoin_abi,
            address: stablecoinAddress,
            functionName: "approve",
            args: [perpState as `0x${string}`, marginToken],
            account: address,
            chain,
        })
        await waitForTransactionReceipt(config, { hash: approveHash })
    }

    return { decimals, balanceHuman }
}
