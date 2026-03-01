import { Keypair } from "@solana/web3.js";
export declare const JupiterService: {
    swapToken: (pk: string, inputMint: string, outputMint: string, decimal: number, _amount: number, _slippage: number, gasFee: number, isFeeBurn: boolean, username: string) => Promise<{
        quote: import("@jup-ag/api").QuoteResponse;
        signature: string;
        total_fee_in_sol: number;
        total_fee_in_token: number;
    } | null | undefined>;
    transferFeeSOL: (fee: number, wallet: Keypair) => Promise<void>;
    transferSOL: (fundAmount: number, decimals: number, toPubkey: string, pk: string, lamports?: number, units?: number) => Promise<string | null | undefined>;
    transferSPL: (mint: string, fundAmount: number, decimals: number, toPubkey: string, pk: string, isToken2022: boolean) => Promise<string | null | undefined>;
};
//# sourceMappingURL=jupiter.service.v0.d.ts.map