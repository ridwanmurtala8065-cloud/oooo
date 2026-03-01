"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DexScreenerService = void 0;
const axios_1 = __importDefault(require("axios"));
exports.DexScreenerService = {
    getTokenData: async (tokenAddress) => {
        try {
            const response = await axios_1.default.get(`https://api.dexscreener.com/latest/dex/tokens/${tokenAddress}`, { timeout: 10000 });
            if (!response.data?.pairs || response.data.pairs.length === 0) {
                return null;
            }
            const pair = response.data.pairs[0];
            // Calculate age in seconds
            const createdAt = pair.pairCreatedAt
                ? new Date(pair.pairCreatedAt).getTime()
                : Date.now();
            const age = Math.floor((Date.now() - createdAt) / 1000);
            // Extract 5m volume (if available)
            const volume5m = pair.volume?.m5 || 0;
            return {
                symbol: pair.baseToken?.symbol || "UNKNOWN",
                name: pair.baseToken?.name || "Unknown Token",
                priceUsd: pair.priceUsd || "0",
                liquidity: pair.liquidity?.usd || 0,
                volume24h: pair.volume?.h24 || 0,
                volume5m: volume5m,
                age: age,
                url: pair.url || "",
                chainId: pair.chainId || "",
                pairAddress: pair.pairAddress || tokenAddress,
            };
        }
        catch (error) {
            console.error("DexScreener API Error:", error);
            return null;
        }
    },
    formatTokenInfo: (data) => {
        const priceNum = parseFloat(data.priceUsd);
        const formattedPrice = priceNum === 0 ? "$0" : `$${priceNum.toFixed(8).replace(/\.?0+$/, "")}`;
        const formatNumber = (num) => {
            if (num >= 1e9)
                return (num / 1e9).toFixed(2) + "B";
            if (num >= 1e6)
                return (num / 1e6).toFixed(2) + "M";
            if (num >= 1e3)
                return (num / 1e3).toFixed(2) + "K";
            return num.toFixed(2);
        };
        const formatAge = (seconds) => {
            const hours = Math.floor(seconds / 3600);
            const minutes = Math.floor((seconds % 3600) / 60);
            if (hours > 0)
                return `${hours}h ${minutes}m`;
            return `${minutes}m`;
        };
        return (`🚀 <b>${data.symbol}</b> (${data.name})\n` +
            `💰 Price: ${formattedPrice}\n` +
            `💧 Liquidity: $${formatNumber(data.liquidity)}\n` +
            `📈 Volume (24h): $${formatNumber(data.volume24h)}\n` +
            `📊 Volume (5m): $${formatNumber(data.volume5m)}\n` +
            `⏱️ Age: ${formatAge(data.age)}\n` +
            `🔗 <a href="${data.url}">View on DexScreener</a>`);
    },
};
