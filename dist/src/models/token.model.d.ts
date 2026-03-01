/** @format */
import mongoose from "mongoose";
declare const _default: mongoose.Model<{
    symbol: string;
    name: string;
    mint: string;
    isAmm: boolean;
    poolId: string;
    creation_ts: number;
    ammKeys?: {
        id: string;
        version: number;
        baseMint: string;
        quoteMint: string;
        lpMint: string;
        baseDecimals: number;
        quoteDecimals: number;
        lpDecimals: number;
        programId: string;
        authority: string;
        openOrders: string;
        targetOrders: string;
        baseVault: string;
        quoteVault: string;
        withdrawQueue: string;
        lpVault: string;
        marketVersion: number;
        marketProgramId: string;
        marketId: string;
        marketAuthority: string;
        marketBaseVault: string;
        marketQuoteVault: string;
        marketBids: string;
        marketAsks: string;
        marketEventQueue: string;
        lookupTableAccount: string;
    } | null | undefined;
    clmmKeys?: {
        id: string;
        lookupTableAccount: string;
        mintProgramIdA: string;
        mintProgramIdB: string;
        mintA: string;
        mintB: string;
        vaultA: string;
        vaultB: string;
        mintDecimalsA: number;
        mintDecimalsB: number;
        rewardInfos: mongoose.Types.DocumentArray<{
            mint: string;
            programId: string;
        }, mongoose.Types.Subdocument<mongoose.mongo.BSON.ObjectId, any, {
            mint: string;
            programId: string;
        }> & {
            mint: string;
            programId: string;
        }>;
        tvl: number;
        ammConfig?: {
            id: string;
            index: number;
            description: string;
            protocolFeeRate: number;
            tradeFeeRate: number;
            tickSpacing: number;
            fundFeeRate: number;
            fundOwner: string;
        } | null | undefined;
        day?: {
            volume: number;
            volumeFee: number;
            feeA: number;
            feeB: number;
            feeApr: number;
            apr: number;
            priceMin: number;
            priceMax: number;
            rewardApr?: {
                A: number;
                B: number;
                C: number;
            } | null | undefined;
        } | null | undefined;
        week?: {
            volume: number;
            volumeFee: number;
            feeA: number;
            feeB: number;
            feeApr: number;
            apr: number;
            priceMin: number;
            priceMax: number;
            rewardApr?: {
                A: number;
                B: number;
                C: number;
            } | null | undefined;
        } | null | undefined;
        month?: {
            volume: number;
            volumeFee: number;
            feeA: number;
            feeB: number;
            feeApr: number;
            apr: number;
            priceMin: number;
            priceMax: number;
            rewardApr?: {
                A: number;
                B: number;
                C: number;
            } | null | undefined;
        } | null | undefined;
    } | null | undefined;
} & mongoose.DefaultTimestampProps, {}, {}, {}, mongoose.Document<unknown, {}, {
    symbol: string;
    name: string;
    mint: string;
    isAmm: boolean;
    poolId: string;
    creation_ts: number;
    ammKeys?: {
        id: string;
        version: number;
        baseMint: string;
        quoteMint: string;
        lpMint: string;
        baseDecimals: number;
        quoteDecimals: number;
        lpDecimals: number;
        programId: string;
        authority: string;
        openOrders: string;
        targetOrders: string;
        baseVault: string;
        quoteVault: string;
        withdrawQueue: string;
        lpVault: string;
        marketVersion: number;
        marketProgramId: string;
        marketId: string;
        marketAuthority: string;
        marketBaseVault: string;
        marketQuoteVault: string;
        marketBids: string;
        marketAsks: string;
        marketEventQueue: string;
        lookupTableAccount: string;
    } | null | undefined;
    clmmKeys?: {
        id: string;
        lookupTableAccount: string;
        mintProgramIdA: string;
        mintProgramIdB: string;
        mintA: string;
        mintB: string;
        vaultA: string;
        vaultB: string;
        mintDecimalsA: number;
        mintDecimalsB: number;
        rewardInfos: mongoose.Types.DocumentArray<{
            mint: string;
            programId: string;
        }, mongoose.Types.Subdocument<mongoose.mongo.BSON.ObjectId, any, {
            mint: string;
            programId: string;
        }> & {
            mint: string;
            programId: string;
        }>;
        tvl: number;
        ammConfig?: {
            id: string;
            index: number;
            description: string;
            protocolFeeRate: number;
            tradeFeeRate: number;
            tickSpacing: number;
            fundFeeRate: number;
            fundOwner: string;
        } | null | undefined;
        day?: {
            volume: number;
            volumeFee: number;
            feeA: number;
            feeB: number;
            feeApr: number;
            apr: number;
            priceMin: number;
            priceMax: number;
            rewardApr?: {
                A: number;
                B: number;
                C: number;
            } | null | undefined;
        } | null | undefined;
        week?: {
            volume: number;
            volumeFee: number;
            feeA: number;
            feeB: number;
            feeApr: number;
            apr: number;
            priceMin: number;
            priceMax: number;
            rewardApr?: {
                A: number;
                B: number;
                C: number;
            } | null | undefined;
        } | null | undefined;
        month?: {
            volume: number;
            volumeFee: number;
            feeA: number;
            feeB: number;
            feeApr: number;
            apr: number;
            priceMin: number;
            priceMax: number;
            rewardApr?: {
                A: number;
                B: number;
                C: number;
            } | null | undefined;
        } | null | undefined;
    } | null | undefined;
} & mongoose.DefaultTimestampProps, {}, {
    timestamps: true;
}> & {
    symbol: string;
    name: string;
    mint: string;
    isAmm: boolean;
    poolId: string;
    creation_ts: number;
    ammKeys?: {
        id: string;
        version: number;
        baseMint: string;
        quoteMint: string;
        lpMint: string;
        baseDecimals: number;
        quoteDecimals: number;
        lpDecimals: number;
        programId: string;
        authority: string;
        openOrders: string;
        targetOrders: string;
        baseVault: string;
        quoteVault: string;
        withdrawQueue: string;
        lpVault: string;
        marketVersion: number;
        marketProgramId: string;
        marketId: string;
        marketAuthority: string;
        marketBaseVault: string;
        marketQuoteVault: string;
        marketBids: string;
        marketAsks: string;
        marketEventQueue: string;
        lookupTableAccount: string;
    } | null | undefined;
    clmmKeys?: {
        id: string;
        lookupTableAccount: string;
        mintProgramIdA: string;
        mintProgramIdB: string;
        mintA: string;
        mintB: string;
        vaultA: string;
        vaultB: string;
        mintDecimalsA: number;
        mintDecimalsB: number;
        rewardInfos: mongoose.Types.DocumentArray<{
            mint: string;
            programId: string;
        }, mongoose.Types.Subdocument<mongoose.mongo.BSON.ObjectId, any, {
            mint: string;
            programId: string;
        }> & {
            mint: string;
            programId: string;
        }>;
        tvl: number;
        ammConfig?: {
            id: string;
            index: number;
            description: string;
            protocolFeeRate: number;
            tradeFeeRate: number;
            tickSpacing: number;
            fundFeeRate: number;
            fundOwner: string;
        } | null | undefined;
        day?: {
            volume: number;
            volumeFee: number;
            feeA: number;
            feeB: number;
            feeApr: number;
            apr: number;
            priceMin: number;
            priceMax: number;
            rewardApr?: {
                A: number;
                B: number;
                C: number;
            } | null | undefined;
        } | null | undefined;
        week?: {
            volume: number;
            volumeFee: number;
            feeA: number;
            feeB: number;
            feeApr: number;
            apr: number;
            priceMin: number;
            priceMax: number;
            rewardApr?: {
                A: number;
                B: number;
                C: number;
            } | null | undefined;
        } | null | undefined;
        month?: {
            volume: number;
            volumeFee: number;
            feeA: number;
            feeB: number;
            feeApr: number;
            apr: number;
            priceMin: number;
            priceMax: number;
            rewardApr?: {
                A: number;
                B: number;
                C: number;
            } | null | undefined;
        } | null | undefined;
    } | null | undefined;
} & mongoose.DefaultTimestampProps & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}, mongoose.Schema<any, mongoose.Model<any, any, any, any, any, any>, {}, {}, {}, {}, {
    timestamps: true;
}, {
    symbol: string;
    name: string;
    mint: string;
    isAmm: boolean;
    poolId: string;
    creation_ts: number;
    ammKeys?: {
        id: string;
        version: number;
        baseMint: string;
        quoteMint: string;
        lpMint: string;
        baseDecimals: number;
        quoteDecimals: number;
        lpDecimals: number;
        programId: string;
        authority: string;
        openOrders: string;
        targetOrders: string;
        baseVault: string;
        quoteVault: string;
        withdrawQueue: string;
        lpVault: string;
        marketVersion: number;
        marketProgramId: string;
        marketId: string;
        marketAuthority: string;
        marketBaseVault: string;
        marketQuoteVault: string;
        marketBids: string;
        marketAsks: string;
        marketEventQueue: string;
        lookupTableAccount: string;
    } | null | undefined;
    clmmKeys?: {
        id: string;
        lookupTableAccount: string;
        mintProgramIdA: string;
        mintProgramIdB: string;
        mintA: string;
        mintB: string;
        vaultA: string;
        vaultB: string;
        mintDecimalsA: number;
        mintDecimalsB: number;
        rewardInfos: mongoose.Types.DocumentArray<{
            mint: string;
            programId: string;
        }, mongoose.Types.Subdocument<mongoose.mongo.BSON.ObjectId, any, {
            mint: string;
            programId: string;
        }> & {
            mint: string;
            programId: string;
        }>;
        tvl: number;
        ammConfig?: {
            id: string;
            index: number;
            description: string;
            protocolFeeRate: number;
            tradeFeeRate: number;
            tickSpacing: number;
            fundFeeRate: number;
            fundOwner: string;
        } | null | undefined;
        day?: {
            volume: number;
            volumeFee: number;
            feeA: number;
            feeB: number;
            feeApr: number;
            apr: number;
            priceMin: number;
            priceMax: number;
            rewardApr?: {
                A: number;
                B: number;
                C: number;
            } | null | undefined;
        } | null | undefined;
        week?: {
            volume: number;
            volumeFee: number;
            feeA: number;
            feeB: number;
            feeApr: number;
            apr: number;
            priceMin: number;
            priceMax: number;
            rewardApr?: {
                A: number;
                B: number;
                C: number;
            } | null | undefined;
        } | null | undefined;
        month?: {
            volume: number;
            volumeFee: number;
            feeA: number;
            feeB: number;
            feeApr: number;
            apr: number;
            priceMin: number;
            priceMax: number;
            rewardApr?: {
                A: number;
                B: number;
                C: number;
            } | null | undefined;
        } | null | undefined;
    } | null | undefined;
} & mongoose.DefaultTimestampProps, mongoose.Document<unknown, {}, mongoose.FlatRecord<{
    symbol: string;
    name: string;
    mint: string;
    isAmm: boolean;
    poolId: string;
    creation_ts: number;
    ammKeys?: {
        id: string;
        version: number;
        baseMint: string;
        quoteMint: string;
        lpMint: string;
        baseDecimals: number;
        quoteDecimals: number;
        lpDecimals: number;
        programId: string;
        authority: string;
        openOrders: string;
        targetOrders: string;
        baseVault: string;
        quoteVault: string;
        withdrawQueue: string;
        lpVault: string;
        marketVersion: number;
        marketProgramId: string;
        marketId: string;
        marketAuthority: string;
        marketBaseVault: string;
        marketQuoteVault: string;
        marketBids: string;
        marketAsks: string;
        marketEventQueue: string;
        lookupTableAccount: string;
    } | null | undefined;
    clmmKeys?: {
        id: string;
        lookupTableAccount: string;
        mintProgramIdA: string;
        mintProgramIdB: string;
        mintA: string;
        mintB: string;
        vaultA: string;
        vaultB: string;
        mintDecimalsA: number;
        mintDecimalsB: number;
        rewardInfos: mongoose.Types.DocumentArray<{
            mint: string;
            programId: string;
        }, mongoose.Types.Subdocument<mongoose.mongo.BSON.ObjectId, any, {
            mint: string;
            programId: string;
        }> & {
            mint: string;
            programId: string;
        }>;
        tvl: number;
        ammConfig?: {
            id: string;
            index: number;
            description: string;
            protocolFeeRate: number;
            tradeFeeRate: number;
            tickSpacing: number;
            fundFeeRate: number;
            fundOwner: string;
        } | null | undefined;
        day?: {
            volume: number;
            volumeFee: number;
            feeA: number;
            feeB: number;
            feeApr: number;
            apr: number;
            priceMin: number;
            priceMax: number;
            rewardApr?: {
                A: number;
                B: number;
                C: number;
            } | null | undefined;
        } | null | undefined;
        week?: {
            volume: number;
            volumeFee: number;
            feeA: number;
            feeB: number;
            feeApr: number;
            apr: number;
            priceMin: number;
            priceMax: number;
            rewardApr?: {
                A: number;
                B: number;
                C: number;
            } | null | undefined;
        } | null | undefined;
        month?: {
            volume: number;
            volumeFee: number;
            feeA: number;
            feeB: number;
            feeApr: number;
            apr: number;
            priceMin: number;
            priceMax: number;
            rewardApr?: {
                A: number;
                B: number;
                C: number;
            } | null | undefined;
        } | null | undefined;
    } | null | undefined;
} & mongoose.DefaultTimestampProps>, {}, mongoose.MergeType<mongoose.DefaultSchemaOptions, {
    timestamps: true;
}>> & mongoose.FlatRecord<{
    symbol: string;
    name: string;
    mint: string;
    isAmm: boolean;
    poolId: string;
    creation_ts: number;
    ammKeys?: {
        id: string;
        version: number;
        baseMint: string;
        quoteMint: string;
        lpMint: string;
        baseDecimals: number;
        quoteDecimals: number;
        lpDecimals: number;
        programId: string;
        authority: string;
        openOrders: string;
        targetOrders: string;
        baseVault: string;
        quoteVault: string;
        withdrawQueue: string;
        lpVault: string;
        marketVersion: number;
        marketProgramId: string;
        marketId: string;
        marketAuthority: string;
        marketBaseVault: string;
        marketQuoteVault: string;
        marketBids: string;
        marketAsks: string;
        marketEventQueue: string;
        lookupTableAccount: string;
    } | null | undefined;
    clmmKeys?: {
        id: string;
        lookupTableAccount: string;
        mintProgramIdA: string;
        mintProgramIdB: string;
        mintA: string;
        mintB: string;
        vaultA: string;
        vaultB: string;
        mintDecimalsA: number;
        mintDecimalsB: number;
        rewardInfos: mongoose.Types.DocumentArray<{
            mint: string;
            programId: string;
        }, mongoose.Types.Subdocument<mongoose.mongo.BSON.ObjectId, any, {
            mint: string;
            programId: string;
        }> & {
            mint: string;
            programId: string;
        }>;
        tvl: number;
        ammConfig?: {
            id: string;
            index: number;
            description: string;
            protocolFeeRate: number;
            tradeFeeRate: number;
            tickSpacing: number;
            fundFeeRate: number;
            fundOwner: string;
        } | null | undefined;
        day?: {
            volume: number;
            volumeFee: number;
            feeA: number;
            feeB: number;
            feeApr: number;
            apr: number;
            priceMin: number;
            priceMax: number;
            rewardApr?: {
                A: number;
                B: number;
                C: number;
            } | null | undefined;
        } | null | undefined;
        week?: {
            volume: number;
            volumeFee: number;
            feeA: number;
            feeB: number;
            feeApr: number;
            apr: number;
            priceMin: number;
            priceMax: number;
            rewardApr?: {
                A: number;
                B: number;
                C: number;
            } | null | undefined;
        } | null | undefined;
        month?: {
            volume: number;
            volumeFee: number;
            feeA: number;
            feeB: number;
            feeApr: number;
            apr: number;
            priceMin: number;
            priceMax: number;
            rewardApr?: {
                A: number;
                B: number;
                C: number;
            } | null | undefined;
        } | null | undefined;
    } | null | undefined;
} & mongoose.DefaultTimestampProps> & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}>>;
export default _default;
//# sourceMappingURL=token.model.d.ts.map