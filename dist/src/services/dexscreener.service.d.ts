export interface DexScreenerTokenData {
    symbol: string;
    name: string;
    priceUsd: string;
    liquidity: number;
    volume24h: number;
    volume5m: number;
    age: number;
    url: string;
    chainId: string;
    pairAddress: string;
}
export declare const DexScreenerService: {
    getTokenData: (tokenAddress: string) => Promise<DexScreenerTokenData | null>;
    formatTokenInfo: (data: DexScreenerTokenData) => string;
};
//# sourceMappingURL=dexscreener.service.d.ts.map