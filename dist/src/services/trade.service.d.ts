export declare const TradeService: {
    create: (props: any) => Promise<import("mongoose").Document<unknown, {}, {
        username: string;
        wallet_address: string;
        nonce: number;
        retired: boolean;
        mint: string;
        signature: string;
        trade_type: number;
        trade_source: string;
        sol_amount: number;
        sol_price: number;
        spl_amount: number;
        spl_price: number;
        creation_time: number;
    } & import("mongoose").DefaultTimestampProps, {}, {
        timestamps: true;
    }> & {
        username: string;
        wallet_address: string;
        nonce: number;
        retired: boolean;
        mint: string;
        signature: string;
        trade_type: number;
        trade_source: string;
        sol_amount: number;
        sol_price: number;
        spl_amount: number;
        spl_price: number;
        creation_time: number;
    } & import("mongoose").DefaultTimestampProps & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }>;
    findById: (props: any) => Promise<(import("mongoose").Document<unknown, {}, {
        username: string;
        wallet_address: string;
        nonce: number;
        retired: boolean;
        mint: string;
        signature: string;
        trade_type: number;
        trade_source: string;
        sol_amount: number;
        sol_price: number;
        spl_amount: number;
        spl_price: number;
        creation_time: number;
    } & import("mongoose").DefaultTimestampProps, {}, {
        timestamps: true;
    }> & {
        username: string;
        wallet_address: string;
        nonce: number;
        retired: boolean;
        mint: string;
        signature: string;
        trade_type: number;
        trade_source: string;
        sol_amount: number;
        sol_price: number;
        spl_amount: number;
        spl_price: number;
        creation_time: number;
    } & import("mongoose").DefaultTimestampProps & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }) | null>;
    findOne: (props: any) => Promise<(import("mongoose").Document<unknown, {}, {
        username: string;
        wallet_address: string;
        nonce: number;
        retired: boolean;
        mint: string;
        signature: string;
        trade_type: number;
        trade_source: string;
        sol_amount: number;
        sol_price: number;
        spl_amount: number;
        spl_price: number;
        creation_time: number;
    } & import("mongoose").DefaultTimestampProps, {}, {
        timestamps: true;
    }> & {
        username: string;
        wallet_address: string;
        nonce: number;
        retired: boolean;
        mint: string;
        signature: string;
        trade_type: number;
        trade_source: string;
        sol_amount: number;
        sol_price: number;
        spl_amount: number;
        spl_price: number;
        creation_time: number;
    } & import("mongoose").DefaultTimestampProps & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }) | null>;
    findLastOne: (props: any) => Promise<(import("mongoose").Document<unknown, {}, {
        username: string;
        wallet_address: string;
        nonce: number;
        retired: boolean;
        mint: string;
        signature: string;
        trade_type: number;
        trade_source: string;
        sol_amount: number;
        sol_price: number;
        spl_amount: number;
        spl_price: number;
        creation_time: number;
    } & import("mongoose").DefaultTimestampProps, {}, {
        timestamps: true;
    }> & {
        username: string;
        wallet_address: string;
        nonce: number;
        retired: boolean;
        mint: string;
        signature: string;
        trade_type: number;
        trade_source: string;
        sol_amount: number;
        sol_price: number;
        spl_amount: number;
        spl_price: number;
        creation_time: number;
    } & import("mongoose").DefaultTimestampProps & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }) | null>;
    find: (props: any) => Promise<(import("mongoose").Document<unknown, {}, {
        username: string;
        wallet_address: string;
        nonce: number;
        retired: boolean;
        mint: string;
        signature: string;
        trade_type: number;
        trade_source: string;
        sol_amount: number;
        sol_price: number;
        spl_amount: number;
        spl_price: number;
        creation_time: number;
    } & import("mongoose").DefaultTimestampProps, {}, {
        timestamps: true;
    }> & {
        username: string;
        wallet_address: string;
        nonce: number;
        retired: boolean;
        mint: string;
        signature: string;
        trade_type: number;
        trade_source: string;
        sol_amount: number;
        sol_price: number;
        spl_amount: number;
        spl_price: number;
        creation_time: number;
    } & import("mongoose").DefaultTimestampProps & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    })[]>;
    updateOne: (props: any) => Promise<(import("mongoose").Document<unknown, {}, {
        username: string;
        wallet_address: string;
        nonce: number;
        retired: boolean;
        mint: string;
        signature: string;
        trade_type: number;
        trade_source: string;
        sol_amount: number;
        sol_price: number;
        spl_amount: number;
        spl_price: number;
        creation_time: number;
    } & import("mongoose").DefaultTimestampProps, {}, {
        timestamps: true;
    }> & {
        username: string;
        wallet_address: string;
        nonce: number;
        retired: boolean;
        mint: string;
        signature: string;
        trade_type: number;
        trade_source: string;
        sol_amount: number;
        sol_price: number;
        spl_amount: number;
        spl_price: number;
        creation_time: number;
    } & import("mongoose").DefaultTimestampProps & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }) | null>;
    deleteOne: (props: any) => Promise<(import("mongoose").Document<unknown, {}, {
        username: string;
        wallet_address: string;
        nonce: number;
        retired: boolean;
        mint: string;
        signature: string;
        trade_type: number;
        trade_source: string;
        sol_amount: number;
        sol_price: number;
        spl_amount: number;
        spl_price: number;
        creation_time: number;
    } & import("mongoose").DefaultTimestampProps, {}, {
        timestamps: true;
    }> & {
        username: string;
        wallet_address: string;
        nonce: number;
        retired: boolean;
        mint: string;
        signature: string;
        trade_type: number;
        trade_source: string;
        sol_amount: number;
        sol_price: number;
        spl_amount: number;
        spl_price: number;
        creation_time: number;
    } & import("mongoose").DefaultTimestampProps & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }) | null>;
    getCustomTradeInfo: (username: string, message_id: number) => Promise<any>;
    storeCustomTradeInfo: (mint: string, username: string, message_id: number) => Promise<void>;
    getMintDecimal: (mint: string) => Promise<any>;
    setMintDecimal: (mint: string, decimal: number) => Promise<void>;
};
//# sourceMappingURL=trade.service.d.ts.map