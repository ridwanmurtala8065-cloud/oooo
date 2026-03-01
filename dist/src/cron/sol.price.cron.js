"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.runSOLPriceUpdateSchedule = void 0;
const spl_token_1 = require("@solana/spl-token");
const node_cron_1 = __importDefault(require("node-cron"));
const redis_1 = __importDefault(require("../services/redis"));
// Use env-configurable cron expression. Default: once per minute
const SOL_PRICE_CRON = process.env.SOL_PRICE_CRON_EXPR || "0 * * * * *";
const runSOLPriceUpdateSchedule = () => {
    try {
        node_cron_1.default
            .schedule(SOL_PRICE_CRON, () => {
            updateSolPrice();
        })
            .start();
    }
    catch (error) {
        console.error(`Error running the Schedule Job for fetching the chat data: ${error}`);
    }
};
exports.runSOLPriceUpdateSchedule = runSOLPriceUpdateSchedule;
const BIRDEYE_API_KEY = process.env.BIRD_EVEY_API || "";
const REQUEST_HEADER = {
    accept: "application/json",
    "x-chain": "solana",
    "X-API-KEY": BIRDEYE_API_KEY,
};
const COINGECKO_URL = "https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd";
const updateSolPrice = async () => {
    try {
        const solmint = spl_token_1.NATIVE_MINT.toString();
        const key = `${solmint}_price`;
        // Try CoinGecko first (no API key required)
        try {
            const r = await fetch(COINGECKO_URL);
            if (r.ok) {
                const j = await r.json();
                const price = j?.solana?.usd ?? null;
                if (price !== null && typeof price !== "undefined") {
                    await redis_1.default.set(key, String(price));
                    return;
                }
            }
        }
        catch (cgErr) {
            // fall through to Birdeye if available
        }
        // Fallback: Birdeye (requires API key)
        if (BIRDEYE_API_KEY) {
            try {
                const options = { method: "GET", headers: REQUEST_HEADER };
                const response = await fetch(`https://public-api.birdeye.so/defi/price?address=${solmint}`, options);
                const res = await response.json();
                const price = res?.data?.value ?? res?.data?.price ?? null;
                if (price === null || typeof price === "undefined") {
                    console.log("SOL price cron: unexpected Birdeye response, skipping update", res);
                    return;
                }
                await redis_1.default.set(key, String(price));
                return;
            }
            catch (beErr) {
                console.log("SOL price cron: Birdeye fallback failed", beErr);
                return;
            }
        }
        console.log("SOL price cron: no price providers returned a value");
    }
    catch (e) {
        console.log("🚀 ~ SOL price cron job ~ Failed", e);
    }
};
