require("dotenv").config();

const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const KEY = process.env.TWELVE_DATA_API_KEY || "";

const crypto = new Set([
  "BTCUSDT",
  "ETHUSDT",
  "BNBUSDT",
  "SOLUSDT",
  "XRPUSDT",
  "DOGEUSDT"
]);

const map = {
  "EURUSD": "EUR/USD",
  "GBPUSD": "GBP/USD",
  "USDJPY": "USD/JPY",
  "USDCHF": "USD/CHF",
  "AUDUSD": "AUD/USD",
  "USDCAD": "USD/CAD",
  "NZDUSD": "NZD/USD",
  "XAUUSD": "XAU/USD"
};

const ti = (i) =>
  i === "1m"
    ? "1min"
    : i === "5m"
    ? "5min"
    : i === "15m"
    ? "15min"
    : "1h";

const tdrows = (x) =>
  (x || [])
    .slice()
    .reverse()
    .map((v) => ({
      t: new Date(v.datetime + "Z").getTime(),
      o: +v.open,
      h: +v.high,
      l: +v.low,
      c: +v.close,
      v: +(v.volume || 0)
    }));

async function td(s, i, n) {
  if (!KEY) {
    throw Error("Twelve Data API key missing. Put it in .env");
  }

  let u = new URL("https://api.twelvedata.com/time_series");

  u.searchParams.set("symbol", map[s] || s);
  u.searchParams.set("interval", ti(i));
  u.searchParams.set("outputsize", n);
  u.searchParams.set("timezone", "UTC");
  u.searchParams.set("apikey", KEY);

  let r = await fetch(u);
  let d = await r.json();

  if (!r.ok || d.status === "error") {
    throw Error(d.message || "Twelve Data error");
  }

  return tdrows(d.values);
}

async function bn(s, i, n) {
  let r = await fetch(
    `https://api.binance.com/api/v3/klines?symbol=${s}&interval=${i}&limit=${n}`
  );

  if (!r.ok) {
    throw Error("Binance data unavailable");
  }

  return (await r.json()).map((x) => ({
    t: +x[0],
    o: +x[1],
    h: +x[2],
    l: +x[3],
    c: +x[4],
    v: +x[5]
  }));
}

app.get("/api/candles", async (q, res) => {
  try {
    let s = String(q.query.symbol || "BTCUSDT");
    let i = String(q.query.interval || "1m");
    let n = Math.min(
      1000,
      Math.max(60, +q.query.limit || 300)
    );

    res.json({
      data: crypto.has(s)
        ? await bn(s, i, n)
        : await td(s, i, n)
    });
  } catch (e) {
    res.status(502).json({
      error: e.message
    });
  }
});

app.use(express.static(path.join(__dirname, "public")));

app.listen(
  PORT,
  "0.0.0.0",
  () => console.log("Professor Vison running on port " + PORT)
);