import { QuoteRes } from "./jupiter.service";
export declare class PNLService {
    wallet_address: string;
    mint: string;
    quote: QuoteRes | undefined | null;
    constructor(_wallet_address: string, _mint: string, _quote?: QuoteRes | undefined | null);
    initialize(): Promise<void>;
    getPNLInfo(): Promise<{
        profitInSOL: number;
        percent: number;
    } | null | undefined>;
    getPNLText(): Promise<string | null>;
    getPNLCard(pnlData: any): Promise<any>;
    getBoughtAmount(): Promise<number | null>;
    /**
     * inAmount: SOL amount spent
     * outAmount: mint amount received
     */
    afterBuy(inAmount: number, outAmount: number): Promise<(import("mongoose").Document<unknown, {}, {
        wallet_address: string;
        mint: string;
        sol_amount: number;
        creation_time: number;
        volume: number;
        received_sol_amount: number;
        amount: number;
    } & import("mongoose").DefaultTimestampProps, {}, {
        timestamps: true;
    }> & {
        wallet_address: string;
        mint: string;
        sol_amount: number;
        creation_time: number;
        volume: number;
        received_sol_amount: number;
        amount: number;
    } & import("mongoose").DefaultTimestampProps & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }) | null>;
    /**
     * Update position after sell
     * @param outAmount received SOL amount
     * @param sellPercent sell percent
     * @returns
     */
    afterSell(outAmount: number, sellPercent: number): Promise<(import("mongoose").Document<unknown, {}, {
        wallet_address: string;
        mint: string;
        sol_amount: number;
        creation_time: number;
        volume: number;
        received_sol_amount: number;
        amount: number;
    } & import("mongoose").DefaultTimestampProps, {}, {
        timestamps: true;
    }> & {
        wallet_address: string;
        mint: string;
        sol_amount: number;
        creation_time: number;
        volume: number;
        received_sol_amount: number;
        amount: number;
    } & import("mongoose").DefaultTimestampProps & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }) | null | undefined>;
}
//# sourceMappingURL=pnl.service.d.ts.map