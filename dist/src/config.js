"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RAYDIUM_CLMM_URL = exports.RAYDIUM_AMM_URL = exports.RAYDIUM_PASS_TIME = exports.PNL_SHOW_THRESHOLD_USD = exports.PNL_IMG_GENERATOR_API = exports.GROWSOL_API_ENDPOINT = exports.GrowTradeVersion = exports.MAX_WALLET = exports.MAX_CHECK_JITO = exports.JUPITER_PROJECT = exports.WK = exports.DAY = exports.HOUR = exports.MIN = exports.REFERRAL_ACCOUNT = exports.REQUEST_HEADER = exports.JITO_UUID = exports.BIRDEYE_API_KEY = exports.BIRDEYE_API_URL = exports.RESERVE_WALLET = exports.private_connection = exports.connection = exports.COMMITMENT_LEVEL = exports.PRIVATE_RPC_ENDPOINT = exports.RPC_WEBSOCKET_ENDPOINT = exports.MAINNET_RPC = exports.REDIS_URI = exports.ALERT_BOT_TOKEN_SECRET = exports.TELEGRAM_BOT_API_TOKEN = exports.MONGODB_URL = void 0;
const web3_js_1 = require("@solana/web3.js");
require("dotenv/config");
function requireEnv(name) {
    const v = process.env[name];
    if (!v || !v.trim()) {
        throw new Error(`Missing required env var: ${name}`);
    }
    return v.trim();
}
function publicKeyFromEnv(name) {
    const v = process.env[name];
    if (!v || !v.trim()) {
        console.warn(`Missing env var: ${name}`);
        return null;
    }
    try {
        return new web3_js_1.PublicKey(v.trim());
    }
    catch {
        console.warn(`Invalid Solana public key for env var ${name}: ${v}`);
        return null;
    }
}
exports.MONGODB_URL = process.env.MONGODB_URL;
exports.TELEGRAM_BOT_API_TOKEN = process.env.TELEGRAM_BOT_API_TOKEN;
exports.ALERT_BOT_TOKEN_SECRET = process.env.ALERT_BOT_API_TOKEN || process.env.ALERT_BOT_TOKEN;
exports.REDIS_URI = process.env.REDIS_URI;
if (!exports.TELEGRAM_BOT_API_TOKEN) {
    console.warn("⚠️ TELEGRAM_BOT_API_TOKEN is not defined");
}
exports.MAINNET_RPC = process.env.MAINNET_RPC || "https://api.mainnet-beta.solana.com";
exports.RPC_WEBSOCKET_ENDPOINT = process.env.RPC_WEBSOCKET_ENDPOINT || "ws://api.mainnet-beta.solana.com";
exports.PRIVATE_RPC_ENDPOINT = process.env.PRIVATE_RPC_ENDPOINT || "https://api.mainnet-beta.solana.com";
exports.COMMITMENT_LEVEL = 'finalized';
exports.connection = new web3_js_1.Connection(exports.MAINNET_RPC, {
    commitment: exports.COMMITMENT_LEVEL,
    confirmTransactionInitialTimeout: 120000
});
exports.private_connection = new web3_js_1.Connection(exports.PRIVATE_RPC_ENDPOINT, {
    commitment: exports.COMMITMENT_LEVEL,
    confirmTransactionInitialTimeout: 120000
});
// IMPORTANT: Do not hardcode your reserve/fee wallet in source.
// Configure it via environment variable RESERVE_WALLET
exports.RESERVE_WALLET = publicKeyFromEnv("RESERVE_WALLET") || web3_js_1.PublicKey.default;
exports.BIRDEYE_API_URL = "https://public-api.birdeye.so";
exports.BIRDEYE_API_KEY = process.env.BIRD_EVEY_API || "";
exports.JITO_UUID = process.env.JITO_UUID || "";
exports.REQUEST_HEADER = {
    'accept': 'application/json',
    'x-chain': 'solana',
    'X-API-KEY': exports.BIRDEYE_API_KEY,
};
// Optional: used for partner/referral integrations (if enabled in your flow)
// Configure via env var REFERRAL_ACCOUNT
exports.REFERRAL_ACCOUNT = process.env.REFERRAL_ACCOUNT?.trim() || "";
exports.MIN = 60;
exports.HOUR = 60 * exports.MIN;
exports.DAY = 24 * exports.HOUR;
exports.WK = 7 * exports.DAY;
exports.JUPITER_PROJECT = new web3_js_1.PublicKey("45ruCyfdRkWpRNGEqWzjCiXRHkZs8WXCLQ67Pnpye7Hp");
exports.MAX_CHECK_JITO = 20;
exports.MAX_WALLET = 5;
exports.GrowTradeVersion = '| Coin Hunter Trading Bot';
exports.GROWSOL_API_ENDPOINT = process.env.GROWSOL_API_ENDPOINT || "http://127.0.0.1:5001";
exports.PNL_IMG_GENERATOR_API = process.env.PNL_IMG_GENERATOR_API || "http://127.0.0.1:3001";
exports.PNL_SHOW_THRESHOLD_USD = 0.00000005;
exports.RAYDIUM_PASS_TIME = 5 * 60 * 60 * 1000; // 5 * 24  3days * 24h * 60mins * 60 seconds * 1000 millisecons
exports.RAYDIUM_AMM_URL = 'https://api.raydium.io/v2/main/pairs';
exports.RAYDIUM_CLMM_URL = 'https://api.raydium.io/v2/ammV3/ammPools';
