import { createContext, useContext, useState, useEffect, useRef } from "react"
import type { ReactNode } from "react"
import { decodeErrorResult } from "viem"
import { position_manager_abi, liquidity_manager_abi } from "../backend/abis"

// Combined ABI used as a fallback for manual error decoding when viem's automatic
// decoding fails (e.g. when the revert originates from a different contract in the call stack).
const COMBINED_ABI = [...position_manager_abi, ...liquidity_manager_abi]

type TransactionContextType = {
    isPending: boolean
    setPending: (pending: boolean) => void
    setError: (msg: string | null) => void
}

const TransactionContext = createContext<TransactionContextType | null>(null)

export const useTransaction = () => {
    const ctx = useContext(TransactionContext)
    if (!ctx) throw new Error("useTransaction must be used within TransactionProvider")
    return ctx
}

const formatDecoded = (errorName: string, args: readonly unknown[] | undefined): string => {
    if (!args || args.length === 0) return errorName
    const formatted = (args as unknown[]).map(a =>
        typeof a === "bigint" ? a.toString() : String(a)
    ).join(", ")
    return `${errorName}(${formatted})`
}

// Walk viem's cause chain to extract the innermost revert reason, falling back to the top-level message.
export const parseTransactionError = (err: unknown): string => {
    const message = err instanceof Error ? err.message : String(err)

    // Extract the selector + args hex that viem embeds in the message string
    const match = message.match(/custom error (0x[0-9a-fA-F]+):\s*([0-9a-fA-F]*)/)
    if (match) {
        const raw = (match[1] + match[2]) as `0x${string}`
        try {
            const decoded = decodeErrorResult({ abi: COMBINED_ABI as never, data: raw })
            return formatDecoded(decoded.errorName, decoded.args)
        } catch { /* selector not in our ABI */ }
    }

    // Also grab the function name from the call data if present
    if (err instanceof Error) return err.message
    return "Unknown error"
}

const DOTS = ["", "*", "**", "***"]

const PendingOverlay = () => {
    const [dotIndex, setDotIndex] = useState(0)
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

    useEffect(() => {
        intervalRef.current = setInterval(() => {
            setDotIndex(i => (i + 1) % DOTS.length)
        }, 500)
        return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
    }, [])

    return (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center">
            <span className="text-lg text-center">
                {DOTS[dotIndex]} Transaction Pending {DOTS[dotIndex]}
            </span>
        </div>
    )
}

const ErrorOverlay = ({ message, onDismiss }: { message: string; onDismiss: () => void }) => (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 p-6 bg-zinc-900 ring-1 ring-red-500 rounded-sm max-w-sm w-full mx-4">
            <span className="text-red-400 text-sm text-center font-mono break-all">{message}</span>
            <button
                onClick={onDismiss}
                className="px-4 py-1 ring-1 ring-zinc-400 rounded-sm hover:bg-zinc-700 transition-colors duration-100 text-sm"
            >
                Dismiss
            </button>
        </div>
    </div>
)

export const TransactionProvider = ({ children }: { children: ReactNode }) => {
    const [isPending, setIsPending] = useState(false)
    const [error, setError] = useState<string | null>(null)

    return (
        <TransactionContext.Provider value={{ isPending, setPending: setIsPending, setError }}>
            {isPending && <PendingOverlay />}
            {error && <ErrorOverlay message={error} onDismiss={() => setError(null)} />}
            {children}
        </TransactionContext.Provider>
    )
}
