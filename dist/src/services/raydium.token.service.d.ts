export declare const RaydiumTokenService: {
    create: (props: any) => Promise<(import("mongoose").Document<unknown, {}, {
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
            rewardInfos: import("mongoose").Types.DocumentArray<{
                mint: string;
                programId: string;
            }, import("mongoose").Types.Subdocument<import("bson").ObjectId, any, {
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
    } & import("mongoose").DefaultTimestampProps, {}, {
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
            rewardInfos: import("mongoose").Types.DocumentArray<{
                mint: string;
                programId: string;
            }, import("mongoose").Types.Subdocument<import("bson").ObjectId, any, {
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
    } & import("mongoose").DefaultTimestampProps & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }) | undefined>;
    findById: (props: any) => Promise<(import("mongoose").Document<unknown, {}, {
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
            rewardInfos: import("mongoose").Types.DocumentArray<{
                mint: string;
                programId: string;
            }, import("mongoose").Types.Subdocument<import("bson").ObjectId, any, {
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
    } & import("mongoose").DefaultTimestampProps, {}, {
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
            rewardInfos: import("mongoose").Types.DocumentArray<{
                mint: string;
                programId: string;
            }, import("mongoose").Types.Subdocument<import("bson").ObjectId, any, {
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
    } & import("mongoose").DefaultTimestampProps & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }) | null>;
    findOne: (props: any) => Promise<(import("mongoose").Document<unknown, {}, {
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
            rewardInfos: import("mongoose").Types.DocumentArray<{
                mint: string;
                programId: string;
            }, import("mongoose").Types.Subdocument<import("bson").ObjectId, any, {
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
    } & import("mongoose").DefaultTimestampProps, {}, {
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
            rewardInfos: import("mongoose").Types.DocumentArray<{
                mint: string;
                programId: string;
            }, import("mongoose").Types.Subdocument<import("bson").ObjectId, any, {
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
    } & import("mongoose").DefaultTimestampProps & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }) | null>;
    findLastOne: (props: any) => Promise<(import("mongoose").Document<unknown, {}, {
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
            rewardInfos: import("mongoose").Types.DocumentArray<{
                mint: string;
                programId: string;
            }, import("mongoose").Types.Subdocument<import("bson").ObjectId, any, {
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
    } & import("mongoose").DefaultTimestampProps, {}, {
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
            rewardInfos: import("mongoose").Types.DocumentArray<{
                mint: string;
                programId: string;
            }, import("mongoose").Types.Subdocument<import("bson").ObjectId, any, {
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
    } & import("mongoose").DefaultTimestampProps & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }) | null>;
    find: (props: any) => Promise<(import("mongoose").Document<unknown, {}, {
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
            rewardInfos: import("mongoose").Types.DocumentArray<{
                mint: string;
                programId: string;
            }, import("mongoose").Types.Subdocument<import("bson").ObjectId, any, {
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
    } & import("mongoose").DefaultTimestampProps, {}, {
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
            rewardInfos: import("mongoose").Types.DocumentArray<{
                mint: string;
                programId: string;
            }, import("mongoose").Types.Subdocument<import("bson").ObjectId, any, {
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
    } & import("mongoose").DefaultTimestampProps & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    })[]>;
    updateOne: (props: any) => Promise<(import("mongoose").Document<unknown, {}, {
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
            rewardInfos: import("mongoose").Types.DocumentArray<{
                mint: string;
                programId: string;
            }, import("mongoose").Types.Subdocument<import("bson").ObjectId, any, {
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
    } & import("mongoose").DefaultTimestampProps, {}, {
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
            rewardInfos: import("mongoose").Types.DocumentArray<{
                mint: string;
                programId: string;
            }, import("mongoose").Types.Subdocument<import("bson").ObjectId, any, {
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
    } & import("mongoose").DefaultTimestampProps & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }) | null>;
    findOneAndUpdate: (props: any) => Promise<(import("mongoose").Document<unknown, {}, {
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
            rewardInfos: import("mongoose").Types.DocumentArray<{
                mint: string;
                programId: string;
            }, import("mongoose").Types.Subdocument<import("bson").ObjectId, any, {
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
    } & import("mongoose").DefaultTimestampProps, {}, {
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
            rewardInfos: import("mongoose").Types.DocumentArray<{
                mint: string;
                programId: string;
            }, import("mongoose").Types.Subdocument<import("bson").ObjectId, any, {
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
    } & import("mongoose").DefaultTimestampProps & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }) | null>;
    deleteOne: (props: any) => Promise<(import("mongoose").Document<unknown, {}, {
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
            rewardInfos: import("mongoose").Types.DocumentArray<{
                mint: string;
                programId: string;
            }, import("mongoose").Types.Subdocument<import("bson").ObjectId, any, {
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
    } & import("mongoose").DefaultTimestampProps, {}, {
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
            rewardInfos: import("mongoose").Types.DocumentArray<{
                mint: string;
                programId: string;
            }, import("mongoose").Types.Subdocument<import("bson").ObjectId, any, {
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
    } & import("mongoose").DefaultTimestampProps & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }) | null>;
};
//# sourceMappingURL=raydium.token.service.d.ts.map