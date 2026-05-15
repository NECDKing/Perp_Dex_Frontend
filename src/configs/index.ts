import { getDefaultConfig } from '@rainbow-me/rainbowkit'
import { anvil } from 'wagmi/chains'

export const wagmi_config = getDefaultConfig({
  appName: 'My RainbowKit App',
  projectId: 'YOUR_PROJECT_ID',
  chains: [anvil],
  ssr: false
})