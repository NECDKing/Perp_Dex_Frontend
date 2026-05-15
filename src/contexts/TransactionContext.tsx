import { createContext, useContext, useState, useEffect, useRef } from "react"
import type { ReactNode } from "react"

type TransactionContextType = {
    isPending: boolean
    setPending: (pending: boolean) => void
}

const TransactionContext = createContext<TransactionContextType | null>(null)

export const useTransaction = () => {
    const ctx = useContext(TransactionContext)
    if (!ctx) throw new Error("useTransaction must be used within TransactionProvider")
    return ctx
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

export const TransactionProvider = ({ children }: { children: ReactNode }) => {
    const [isPending, setIsPending] = useState(false)

    return (
        <TransactionContext.Provider value={{ isPending, setPending: setIsPending }}>
            {isPending && <PendingOverlay />}
            {children}
        </TransactionContext.Provider>
    )
}
