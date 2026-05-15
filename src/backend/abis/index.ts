import PerpState from './PerpState.json'
import PerpPositionManager from './PerpPositionManager.json'
import LiquidityPositionManager from './LiquidityPositionManager.json'
import ERC20Mock from './ERC20Mock.json'
import MockV3Aggregator from './MockV3Aggregator.json'
import type {Abi} from "viem"

export const perp_state_abi = PerpState as Abi
export const position_manager_abi = PerpPositionManager as Abi
export const liquidity_manager_abi = LiquidityPositionManager as Abi
export const stablecoin_abi = ERC20Mock as Abi
export const chainlink_abi = MockV3Aggregator as Abi
