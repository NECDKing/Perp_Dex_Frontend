"use client"
import { InputForm } from "./ui/InputForm"
import { useState, useMemo } from "react"
import { useAccount, useConfig } from "wagmi"
import { useWriteContract } from "wagmi"
import { waitForTransactionReceipt } from "@wagmi/core"
import { position_manager_abi } from "../backend/abis"
import { tradingManager, PRECISION } from "../backend/constants"
import { ensureApproval } from "../backend/utils/ensureApproval"
import { useTransaction, parseTransactionError } from "../contexts/TransactionContext"
import { useQueryClient } from "@tanstack/react-query"
import { useMacros, useTokenPrice } from "../contexts/ProxyContext"
import { useAsset } from "../contexts/AssetContext"
import { computeLiquidationPrice } from "../utils/computes"

export const OpenPositionForm = () => {
    const [positionSize, setPositionSize] = useState("")
    const [marginSize, setMarginSize] = useState("")
    const [direction, setDirection] = useState<"long" | "short">("long")
    const { address, chain } = useAccount();
    const config = useConfig();
    const { isPending, setPending, setError } = useTransaction()
    const formOutline = direction === "long" ? " ring-1 ring-green-500 " : " ring-1 ring-red-500 "
    const { writeContractAsync } = useWriteContract()
    const queryClient = useQueryClient()
    const macros = useMacros()
    const tokenPrice = useTokenPrice()
    const { selectedAsset } = useAsset()

    const liquidationPrice = useMemo(() => {
        const pos = parseFloat(positionSize)
        const margin = parseFloat(marginSize)
        const price = tokenPrice != null ? parseFloat(tokenPrice) : 0
        const posIntToken = tokenPrice != null ? pos / price : 0
        return computeLiquidationPrice(posIntToken, margin, price, direction === "long")
    }, [positionSize, marginSize, direction, tokenPrice])

    const handleSubmit = async () => {
        const positionUsd = parseFloat(positionSize)
        const marginUsd = parseFloat(marginSize)
        if (!positionUsd || !marginUsd) return

        const positionContract = BigInt(Math.round(positionUsd * 10 ** PRECISION))
        const marginContract = BigInt(Math.round(marginUsd * 10 ** PRECISION))

        setPending(true)
        try {
            const approval = await ensureApproval(config, writeContractAsync, address as `0x${string}`, chain, marginUsd)
            if (!approval) return
            const openHash = await writeContractAsync({
                abi: position_manager_abi,
                address: tradingManager as `0x${string}`,
                functionName: "openPosition",
                args: [selectedAsset.address, direction === "long", positionContract, marginContract],
                account: address,
                chain: chain,
            })
            await waitForTransactionReceipt(config, { hash: openHash })
            setTimeout(() => queryClient.invalidateQueries({ queryKey: ['activeUserTradingPositions', address] }), parseInt(import.meta.env.VITE_INDEXER_SYNC_DELAY_MS))
        } catch (err) {
            setError(parseTransactionError(err))
        } finally {
            setPending(false)
        }
    }
    return (
        <div className={`flex flex-col w-1/2 gap-3 p-3 bg-zinc-900 ${formOutline} transition-all duration-200`}>
            <div className={`flex overflow-hidden`}>
                <button
                    onClick={() => setDirection("long")}
                    className={`flex-1 py-2 transition-colors duration-100 ${
                        direction === "long"
                            ? "bg-green-600 text-white"
                            : "hover:bg-zinc-500"
                    }`}
                >
                    Long
                </button>
                <button
                    onClick={() => setDirection("short")}
                    className={`flex-1 py-2 transition-colors duration-100 ${
                        direction === "short"
                            ? "bg-red-600 text-white"
                            : "hover:bg-zinc-500"
                    }`}
                >
                    Short
                </button>
            </div>
            <InputForm
                placeholder="Position Size (USD)"
                value={positionSize}
                type="text"
                onChange={(e) => setPositionSize(e.target.value)}
            />
            <InputForm
                placeholder="Margin Size (USD)"
                value={marginSize}
                type="text"
                onChange={(e) => setMarginSize(e.target.value)}
            />
            <div className="m-1 flex flex-col gap-0.5 text-xs text-zinc-400 border-zinc-700 pt-1">
                <div className="flex justify-between">
                    <span>Max Open Long</span>
                    <span className="tabular-nums text-zinc-200">
                        {macros != null ? "$" + (macros.longMaxOpenInToken * Number(tokenPrice)).toFixed(2) : "—"}
                    </span>
                </div>
                <div className="flex justify-between">
                    <span>Max Open Short</span>
                    <span className="tabular-nums text-zinc-200">
                        {macros != null ? "$" + (macros.shortMaxOpenInToken * Number(tokenPrice)).toFixed(2) : "—"}
                    </span>
                </div>
                <div className="flex justify-between">
                    <span>Liquidation Price</span>
                    <span className={`tabular-nums font-medium ${liquidationPrice != null ? (direction === "long" ? "text-red-400" : "text-green-400") : "text-zinc-200"}`}>
                        {liquidationPrice != null ? "$" + liquidationPrice.toFixed(2) : "—"}
                    </span>
                </div>
            </div>
            <button
                onClick={handleSubmit}
                disabled={isPending}
                className={`w-full py-1 rounded-sm transition-colors duration-100 ${formOutline} ${isPending ? "opacity-50 cursor-not-allowed" : "hover:bg-zinc-500 active:bg-[var(--color-bg)]"}`}
            >
                {direction === "long" ? "Open Long" : "Open Short"}
            </button>
           
        </div>
    )
}