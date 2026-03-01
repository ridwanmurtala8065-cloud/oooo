import axios from "axios";

export interface DexScreenerTokenData {
  symbol: string;
  name: string;
  priceUsd: string;
  liquidity: number;
  volume24h: number;
  volume5m: number;
  age: number; // in seconds
  url: string;
  chainId: string;
  pairAddress: string;
}

export const DexScreenerService = {
  getTokenData: async (tokenAddress: string): Promise<DexScreenerTokenData | null> => {
    try {
      const response = await axios.get(
        `https://api.dexscreener.com/latest/dex/tokens/${tokenAddress}`,
        { timeout: 10000 }
      );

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
    } catch (error) {
      console.error("DexScreener API Error:", error);
      return null;
    }
  },

  formatTokenInfo: (data: DexScreenerTokenData): string => {
    const priceNum = parseFloat(data.priceUsd);
    const formattedPrice = priceNum === 0 ? "$0" : `$${priceNum.toFixed(8).replace(/\.?0+$/, "")}`;

    const formatNumber = (num: number): string => {
      if (num >= 1e9) return (num / 1e9).toFixed(2) + "B";
      if (num >= 1e6) return (num / 1e6).toFixed(2) + "M";
      if (num >= 1e3) return (num / 1e3).toFixed(2) + "K";
      return num.toFixed(2);
    };

    const formatAge = (seconds: number): string => {
      const hours = Math.floor(seconds / 3600);
      const minutes = Math.floor((seconds % 3600) / 60);
      if (hours > 0) return `${hours}h ${minutes}m`;
      return `${minutes}m`;
    };

    return (
      `🚀 <b>${data.symbol}</b> (${data.name})\n` +
      `💰 Price: ${formattedPrice}\n` +
      `💧 Liquidity: $${formatNumber(data.liquidity)}\n` +
      `📈 Volume (24h): $${formatNumber(data.volume24h)}\n` +
      `📊 Volume (5m): $${formatNumber(data.volume5m)}\n` +
      `⏱️ Age: ${formatAge(data.age)}\n` +
      `🔗 <a href="${data.url}">View on DexScreener</a>`
    );
  },
};
