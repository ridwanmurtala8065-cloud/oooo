export declare function pumpFunSwap(payerPrivateKey: string, mintStr: string, decimal: number, is_buy: boolean, _amount: number, gasFee: number, _slippage: number, isFeeBurn: boolean, username: string, isToken2022: boolean): Promise<{
    quote: {
        inAmount: number;
        outAmount: number;
    };
    signature: string;
    total_fee_in_sol: number;
    total_fee_in_token: number;
    bundleId: any;
} | undefined>;
//# sourceMappingURL=swap.d.ts.map