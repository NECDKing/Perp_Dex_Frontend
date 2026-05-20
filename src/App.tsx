import { Header, MacroStrip } from './components'
import { HomePage, TradingPage, LiquidityPage, LiquidationPage, RecentLiquidationsPage } from './pages'
import { TransactionProvider, ProxyProvider, AssetProvider } from './contexts'
import './App.css'
import '@rainbow-me/rainbowkit/styles.css'

import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { wagmi_config } from './configs'
import { RainbowKitProvider, darkTheme } from '@rainbow-me/rainbowkit'
import { WagmiProvider } from 'wagmi'
import { QueryClientProvider, QueryClient } from "@tanstack/react-query"

const queryClient = new QueryClient()

const App = () => (
  <BrowserRouter>
    <WagmiProvider config={wagmi_config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider
          modalSize="compact"
          theme={darkTheme({
            accentColor: '#0f0f0f',
            accentColorForeground: '#e1dede',
            borderRadius: 'medium',
            fontStack: 'system',
            overlayBlur: 'small',
          })}
        >
          <AssetProvider>
          <ProxyProvider>
            <TransactionProvider>
              <Header />
              <MacroStrip />
              <main className="flex flex-col justify-center items-center gap-6 max-w-screen-xl mx-auto px-4 py-4 w-full">
                <Routes>
                  <Route path="/"                    element={<HomePage />} />
                  <Route path="/trade"               element={<TradingPage />} />
                  <Route path="/stake"            element={<LiquidityPage />} />
                  <Route path="/liquidate"          element={<LiquidationPage />} />
                  <Route path="/recent-liquidations"  element={<RecentLiquidationsPage />} />
                </Routes>
              </main>
            </TransactionProvider>
          </ProxyProvider>
          </AssetProvider>
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  </BrowserRouter>
)

export default App
