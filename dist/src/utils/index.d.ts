export declare function isValidWalletAddress(address: string): boolean;
export declare const generateReferralCode: (length: number) => string;
export declare function formatNumber(number: bigint | string | number): string;
export declare function formatKMB(val: bigint | string | number): string;
export declare const contractLink: (mint: string) => string;
export declare const birdeyeLink: (mint: string) => string;
export declare const dextoolLink: (mint: string) => string;
export declare const dexscreenerLink: (mint: string) => string;
export declare function formatPrice(price: number): string | 0;
export declare const getPrice: (mint: string) => Promise<number>;
export declare const copytoclipboard: (text: string) => string;
export declare const isEqual: (a: number, b: number) => boolean;
export declare const fromWeiToValue: (wei: string | number, decimal: number) => number;
//# sourceMappingURL=index.d.ts.map