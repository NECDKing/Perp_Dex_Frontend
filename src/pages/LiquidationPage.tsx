import { AtRiskPositionManagementForm, OracleManipulation, PriceDisplay } from "../components"

export const LiquidationPage = () => (
    <>
        <OracleManipulation />
        <PriceDisplay />
        <AtRiskPositionManagementForm
            actionSlot={({ onLiquidate, disabled }) => (
                <div className="flex justify-center">
                    <button
                        onClick={onLiquidate}
                        disabled={disabled}
                        className={`px-4 py-2 rounded-sm ring-1 ring-zinc-400 transition-colors duration-100 whitespace-nowrap ${disabled ? "opacity-50 cursor-not-allowed" : "hover:bg-zinc-500 active:bg-[var(--color-bg)]"}`}
                    >
                        Liquidate
                    </button>
                </div>
            )}
        />
    </>
)
