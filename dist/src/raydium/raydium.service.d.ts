import { ApiClmmPoolsItem, TokenAccount, ApiPoolInfoV4 } from "@raydium-io/raydium-sdk";
import { Connection, PublicKey } from "@solana/web3.js";
export declare const getPriceInSOL: (tokenAddress: string) => Promise<number>;
export declare const calcAmountOut: (connection: Connection, inMint: PublicKey, inDecimal: number, outMint: PublicKey, outDecimal: number, poolId: string, rawAmountIn: number, isAmm: boolean, ammKeys?: any, clmmKeys?: any) => Promise<{
    inputMint: string;
    inAmount: number;
    outputMint: string;
    outAmount: number;
    priceImpactPct: number;
    priceInSol: number;
} | undefined>;
export declare class RaydiumSwapService {
    constructor();
    swapToken(pk: string, inputMint: string, outputMint: string, decimal: number, _amount: number, _slippage: number, gasFee: number, isFeeBurn: boolean, username: string, isToken2022: boolean): Promise<{
        quote: {
            inAmount: number;
            outAmount: number;
        };
        signature: string;
        total_fee_in_sol: number;
        total_fee_in_token: number;
        bundleId: any;
    } | null | undefined>;
}
export declare function getWalletTokenAccount(connection: Connection, wallet: PublicKey): Promise<TokenAccount[]>;
export declare const calculateMicroLamports: (gasvalue: number, cu: number) => number;
export declare const syncAmmPoolKeys: (poolId: string) => Promise<ApiPoolInfoV4>;
export declare const syncClmmPoolKeys: (poolId: string) => Promise<ApiClmmPoolsItem>;
//# sourceMappingURL=raydium.service.d.ts.map