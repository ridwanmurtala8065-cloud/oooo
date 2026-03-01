export declare const PositionService: {
    create: (props: any) => Promise<import("mongoose").Document<unknown, {}, {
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
    }>;
    findById: (props: any) => Promise<(import("mongoose").Document<unknown, {}, {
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
    findOne: (props: any) => Promise<(import("mongoose").Document<unknown, {}, {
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
    findLastOne: (props: any) => Promise<(import("mongoose").Document<unknown, {}, {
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
    find: (props: any) => Promise<(import("mongoose").Document<unknown, {}, {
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
    })[]>;
    findAndSort: (props: any) => Promise<(import("mongoose").Document<unknown, {}, {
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
    })[]>;
    updateOne: (props: any) => Promise<(import("mongoose").Document<unknown, {}, {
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
    findAndUpdateOne: (filter: any, props: any) => Promise<(import("mongoose").Document<unknown, {}, {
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
    deleteOne: (props: any) => Promise<(import("mongoose").Document<unknown, {}, {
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
    updateBuyPosition: (params: any) => Promise<void>;
    updateSellPosition: (params: any) => Promise<(import("mongoose").Document<unknown, {}, {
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
};
//# sourceMappingURL=position.service.d.ts.map