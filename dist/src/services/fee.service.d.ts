import { TransactionInstruction } from "@solana/web3.js";
export declare class FeeService {
    getFeeInstructions(total_fee_in_sol: number, total_fee_in_token: number, username: string, pk: string, mint: string, isToken2022: boolean): Promise<TransactionInstruction[]>;
    calculateFee(username: string, tradeNotional: number): Promise<{
        feeRate: number;
        totalFee: number;
        cashback: number;
        referralReward: number;
        platformFee: number;
        referred_by: any;
    }>;
    recordTradeFee(feeData: any): Promise<{
        success: boolean;
        error?: undefined;
    } | {
        success: boolean;
        error: string;
    }>;
}
//# sourceMappingURL=fee.service.d.ts.map