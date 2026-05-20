## TODO
  - Add liquidation price, pnl and liquidation earn (these are on chain pulls which should run every day, no high frequency)
  - Emit error states — if a transaction fails, the pending overlay just disappears
   silently. Users have no idea what happened: e.g. wallet not connected
  - Implement sliding scale what ifs on liquidation price on margin delta, position delta
  - final clean up: digits, looks, get rid of all testing parts (logs and price manipulation)