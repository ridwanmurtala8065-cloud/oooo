import { AddressLookupTableAccount, Connection, Keypair, TransactionInstruction } from "@solana/web3.js";
import { Instruction } from '@jup-ag/api';
export declare class JupiterService {
    instructionDataToTransactionInstruction(instruction: Instruction | undefined): TransactionInstruction | null;
    getAdressLookupTableAccounts(keys: string[], connection: Connection): Promise<AddressLookupTableAccount[]>;
    private getQuoteLite;
    private normalizeLiteQuote;
    checkTradableOnJupiter(mint: string): Promise<boolean>;
    swapToken(pk: string, inputMint: string, outputMint: string, decimal: number, _amount: number, _slippage: number, gasFee: number, isFeeBurn: boolean, username: string, isToken2022: boolean, trade_source?: string): Promise<{
        quote: import("@jup-ag/api").QuoteResponse;
        signature: string;
        total_fee_in_sol: number;
        total_fee_in_token: number;
        bundleId: string | null;
    } | null | undefined>;
    getQuote(inputMint: string, outputMint: string, inputAmount: number, inDecimal: number, outDecimal: number, retryCount?: number, attemptedLite?: boolean): Promise<QuoteRes | null>;
    transferFeeSOL(fee: number, wallet: Keypair): Promise<void>;
    transferSOL(fundAmount: number, decimals: number, toPubkey: string, pk: string, lamports?: number, units?: number): Promise<string | null | undefined>;
    transferSPL(mint: string, fundAmount: number, decimals: number, toPubkey: string, pk: string, isToken2022: boolean): Promise<string | null | undefined>;
}
export interface QuoteRes {
    inputMint: string;
    inAmount: number;
    outputMint: string;
    outAmount: number;
    priceImpactPct: number;
    priceInSol?: number;
    error?: string;
}
export declare const jupiterService: JupiterService;
export default JupiterService;
//# sourceMappingURL=jupiter.service.d.ts.map