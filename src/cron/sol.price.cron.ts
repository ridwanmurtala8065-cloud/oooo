import { NATIVE_MINT } from "@solana/spl-token";
import cron from "node-cron";
import redisClient from "../services/redis";

// Use env-configurable cron expression. Default: once per minute
const SOL_PRICE_CRON = process.env.SOL_PRICE_CRON_EXPR || "0 * * * * *";

export const runSOLPriceUpdateSchedule = () => {
  try {
    cron
      .schedule(SOL_PRICE_CRON, () => {
        updateSolPrice();
      })
      .start();
  } catch (error) {
    console.error(
      `Error running the Schedule Job for fetching the chat data: ${error}`
    );
  }
};

const BIRDEYE_API_KEY = process.env.BIRD_EVEY_API || "";
const REQUEST_HEADER = {
  accept: "application/json",
  "x-chain": "solana",
  "X-API-KEY": BIRDEYE_API_KEY,
};

const COINGECKO_URL = "https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd";

const updateSolPrice = async () => {
  try {
    const solmint = NATIVE_MINT.toString();
    const key = `${solmint}_price`;

    // Try CoinGecko first (no API key required)
    try {
      const r = await fetch(COINGECKO_URL);
      if (r.ok) {
        const j = await r.json();
        const price = j?.solana?.usd ?? null;
        if (price !== null && typeof price !== "undefined") {
          await redisClient.set(key, String(price));
          return;
        }
      }
    } catch (cgErr) {
      // fall through to Birdeye if available
    }

    // Fallback: Birdeye (requires API key)
    if (BIRDEYE_API_KEY) {
      try {
        const options = { method: "GET", headers: REQUEST_HEADER };
        const response = await fetch(
          `https://public-api.birdeye.so/defi/price?address=${solmint}`,
          options
        );
        const res = await response.json();
        const price = res?.data?.value ?? res?.data?.price ?? null;
        if (price === null || typeof price === "undefined") {
          console.log("SOL price cron: unexpected Birdeye response, skipping update", res);
          return;
        }
        await redisClient.set(key, String(price));
        return;
      } catch (beErr) {
        console.log("SOL price cron: Birdeye fallback failed", beErr);
        return;
      }
    }

    console.log("SOL price cron: no price providers returned a value");
  } catch (e) {
    console.log("🚀 ~ SOL price cron job ~ Failed", e);
  }
};
