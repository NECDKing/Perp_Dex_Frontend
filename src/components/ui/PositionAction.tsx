import { useState } from "react"
import { InputForm } from "./InputForm"

type PositionActionProps = {
    label: string
    placeholder?: string
    onSubmit: (amount: string) => void
    disabled?: boolean
}

export const PositionAction = ({ label, placeholder, onSubmit, disabled }: PositionActionProps) => {
    const [amount, setAmount] = useState("")
    return (
        <div className="flex gap-2 items-center">
            <InputForm
                placeholder={placeholder ?? "Amount (USD)"}
                value={amount}
                type="text"
                onChange={(e) => setAmount(e.target.value)}
            />
            <button
                onClick={() => { onSubmit(amount); setAmount("") }}
                disabled={disabled}
                className={`px-4 py-2 rounded-sm ring-1 ring-zinc-400 transition-colors duration-100 whitespace-nowrap ${disabled ? "opacity-50 cursor-not-allowed" : "hover:bg-zinc-500 active:bg-[var(--color-bg)]"}`}
            >
                {label}
            </button>
        </div>
    )
}
