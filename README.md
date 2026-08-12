# Professor Vison — All Markets

Added:
- Crypto: BTC/USDT, ETH/USDT, BNB/USDT, SOL/USDT, XRP/USDT, DOGE/USDT
- Forex: EUR/USD, GBP/USD, USD/JPY, USD/CHF, AUD/USD, USD/CAD, NZD/USD
- Gold: XAU/USD
- TradingView chart mapping for the selected market
- Live candle polling
- 3-hour backtest
- Existing high-confirmation signal engine

## Setup
1. Install Node.js.
2. Extract this ZIP.
3. Open the folder in Terminal/Command Prompt.
4. Run `npm install`.
5. Copy `.env.example` to `.env`.
6. Get a Twelve Data API key and put it in `.env` as `TWELVE_DATA_API_KEY=...`.
7. Run `npm start`.
8. Open `http://localhost:3000`.

Crypto data comes from Binance. Forex and gold data come from Twelve Data through the backend, keeping the API key out of the browser. Twelve Data documents forex symbols such as EUR/USD and intraday time series; an API key is required.

The TradingView widget is separate from the signal data provider. Forex/gold chart symbols use OANDA examples while the signal engine uses Twelve Data.

No order execution or Martingale is included. Signals are probabilistic and are not financial advice.
