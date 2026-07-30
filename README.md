# Perpetual Margin Trader — Frontend
<img width="2822" height="1346" alt="brave_screenshot_perp-margin-trader-frontend vercel app" src="https://github.com/user-attachments/assets/2ad90219-e319-4cf3-91cb-670a04b78fcc" />

A React + TypeScript frontend for the perpetual margin trading protocol. Connects to the proxy server over WebSocket for live protocol state, queries live indexer for custom user info, and submits transactions directly to the blockchain via the user's wallet.

## Folders

### `src/components/`

UI components, each corresponding to a specific user action or data view.

| File | Description |
|------|-------------|
| `OpenPositionForm.tsx` | Form to open a new leveraged long or short position. Displays max openable positon size.|
| `PositionManagementForm.tsx` | Displays the user's selected active position and allows partial/full close and margin add/withdraw. |
| `LiquidityManagementForm.tsx` | Displays the user's LP position and allows deposit and withdraw. Displays max withdrawable amount. |
| `MacroStrip.tsx` | Live strip showing protocol-wide macros: open interests, funding rate, borrowing rate, liquidity staking rate and liquidity available. |
| `PriceDisplay.tsx` | Live asset price from the proxy server. |
| `AtRiskPositionManagementForm.tsx` | Shows positions approaching liquidation. Allow liquidators to liquidate selected position. Displays position info + projected liquidation incentives. |
| `RecentLiquidationsForm.tsx` | Recent liquidation event log. Displays position info + projected liquidation incentives.|
| `Header.tsx` | Navigation and wallet connection. |
| `ui/` | Shared low-level UI primitives (tables, inputs, buttons). |

### `src/pages/`

| File | Description |
|------|-------------|
| `TradingPage.tsx` | Main trading view => Header + MacroStrip + PriceDisplay + OpenPositionForm + PositionManagementForm |
| `LiquidityPage.tsx` | LP view => Header + MacroStrip + LiquidityManagementForm |
| `LiquidationPage.tsx` | Liquidator view: Header + MacroStrip + PriceDisplay + AtRiskPositionManagementForm |
| `RecentLiquidationsPage.tsx` | Historical liquidations view: Header + MacroStrip + RecentLiquidationsForm|

### `src/contexts/`

| File | Description |
|------|-------------|
| `ProxyContext.tsx` | Manages the WebSocket connection to the proxy server. Subscribes to the selected asset and distributes live state (price, macros, at-risk positions) to all consumers. |
| `AssetContext.tsx` | Tracks the currently selected asset across the app. Changing asset triggers a new WebSocket subscription. |
| `TransactionContext.tsx` | Wraps all contract write calls. Handles transaction submission, transaction pending state, and custom error decoding from the protocol's ABI. |

### `src/backend/`

| File / Folder | Description |
|---------------|-------------|
| `abis/` | Compiled ABIs for `PerpPositionManager` and `LiquidityPositionManager`. These are the source of truth for both the frontend and the indexer. |
| `constants/` | Contract addresses loaded from `deployment/addresses.json`. |
| `utils/` | viem client setup and contract instance helpers. |

### `src/configs/`

wagmi and wallet connector configuration (chain definitions, transport setup).

---

## Running

```bash
npm install
npm run dev
```

Requires the proxy server to be running and reachable. The WebSocket URL is read from `deployment/proxy_server_info.json` written by the proxy server on startup.

## Known Limitations

- **Lagged Display**: all macro and micro info have inevitable lag due to blockchain infrastructure and cost savings. 
- **Omitted Critical Info**: Funding, borrowing, and liquidity reward are not updated real time for cost savings :(
