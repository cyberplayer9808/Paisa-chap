const crypto = new Set([
  "BTCUSDT",
  "ETHUSDT",
  "BNBUSDT",
  "SOLUSDT",
  "XRPUSDT",
  "DOGEUSDT"
]);

const map = {
  EURUSD: "EUR/USD",
  GBPUSD: "GBP/USD",
  USDJPY: "USD/JPY",
  USDCHF: "USD/CHF",
  AUDUSD: "AUD/USD",
  USDCAD: "USD/CAD",
  NZDUSD: "NZD/USD",
  XAUUSD: "XAU/USD"
};

function twelveInterval(interval) {
  if (interval === "1m") return "1min";
  if (interval === "5m") return "5min";
  if (interval === "15m") return "15min";
  return "1h";
}

function convertRows(values) {
  return (values || [])
    .slice()
    .reverse()
    .map(v => ({
      t: new Date(v.datetime + "Z").getTime(),
      o: Number(v.open),
      h: Number(v.high),
      l: Number(v.low),
      c: Number(v.close),
      v: Number(v.volume || 0)
    }));
}

async function getTwelveData(symbol, interval, limit) {
  const key = process.env.TWELVE_DATA_API_KEY;

  if (!key) {
    throw new Error("TWELVE_DATA_API_KEY is missing");
  }

  const url = new URL("https://api.twelvedata.com/time_series");

  url.searchParams.set("symbol", map[symbol] || symbol);
  url.searchParams.set("interval", twelveInterval(interval));
  url.searchParams.set("outputsize", limit);
  url.searchParams.set("timezone", "UTC");
  url.searchParams.set("apikey", key);

  const response = await fetch(url);
  const data = await response.json();

  if (!response.ok || data.status === "error") {
    throw new Error(data.message || "Twelve Data error");
  }

  return convertRows(data.values);
}

async function getBinance(symbol, interval, limit) {
  const url =
    `https://api.binance.com/api/v3/klines` +
    `?symbol=${encodeURIComponent(symbol)}` +
    `&interval=${encodeURIComponent(interval)}` +
    `&limit=${limit}`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Binance data unavailable");
  }

  const data = await response.json();

  return data.map(x => ({
    t: Number(x[0]),
    o: Number(x[1]),
    h: Number(x[2]),
    l: Number(x[3]),
    c: Number(x[4]),
    v: Number(x[5])
  }));
}

export default async function handler(req, res) {
  try {
    const symbol = String(req.query.symbol || "BTCUSDT");
    const interval = String(req.query.interval || "1m");

    let limit = Number(req.query.limit || 300);

    if (!Number.isFinite(limit)) {
      limit = 300;
    }

    limit = Math.min(1000, Math.max(60, limit));

    const data = crypto.has(symbol)
      ? await getBinance(symbol, interval, limit)
      : await getTwelveData(symbol, interval, limit);

    res.status(200).json({ data });
  } catch (error) {
    res.status(502).json({
      error: error.message || "Unable to fetch market data"
    });
  }
}
