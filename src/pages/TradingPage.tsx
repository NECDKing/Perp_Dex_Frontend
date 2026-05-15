import { OpenPositionForm, PositionManagementForm, PriceDisplay } from "../components"

export const TradingPage = () => (
    <>
        <div className="flex w-full">
            <PriceDisplay />
            <OpenPositionForm />
        </div>
        <PositionManagementForm />
    </>
)
