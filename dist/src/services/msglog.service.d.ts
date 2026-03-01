export declare const MsgLogService: {
    create: (props: any) => Promise<import("mongoose").Document<unknown, {}, {
        username: string;
        chat_id: number;
        wallet_address: string;
        mint: string;
        sol_amount: number;
        spl_amount: number;
        creation_time: number;
        msg_id: number;
        parent_msgid: number;
        extra_key: string;
        extra_id?: number | null | undefined;
    } & import("mongoose").DefaultTimestampProps, {}, {
        timestamps: true;
    }> & {
        username: string;
        chat_id: number;
        wallet_address: string;
        mint: string;
        sol_amount: number;
        spl_amount: number;
        creation_time: number;
        msg_id: number;
        parent_msgid: number;
        extra_key: string;
        extra_id?: number | null | undefined;
    } & import("mongoose").DefaultTimestampProps & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }>;
    findById: (props: any) => Promise<(import("mongoose").Document<unknown, {}, {
        username: string;
        chat_id: number;
        wallet_address: string;
        mint: string;
        sol_amount: number;
        spl_amount: number;
        creation_time: number;
        msg_id: number;
        parent_msgid: number;
        extra_key: string;
        extra_id?: number | null | undefined;
    } & import("mongoose").DefaultTimestampProps, {}, {
        timestamps: true;
    }> & {
        username: string;
        chat_id: number;
        wallet_address: string;
        mint: string;
        sol_amount: number;
        spl_amount: number;
        creation_time: number;
        msg_id: number;
        parent_msgid: number;
        extra_key: string;
        extra_id?: number | null | undefined;
    } & import("mongoose").DefaultTimestampProps & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }) | null>;
    findOne: (props: any) => Promise<(import("mongoose").Document<unknown, {}, {
        username: string;
        chat_id: number;
        wallet_address: string;
        mint: string;
        sol_amount: number;
        spl_amount: number;
        creation_time: number;
        msg_id: number;
        parent_msgid: number;
        extra_key: string;
        extra_id?: number | null | undefined;
    } & import("mongoose").DefaultTimestampProps, {}, {
        timestamps: true;
    }> & {
        username: string;
        chat_id: number;
        wallet_address: string;
        mint: string;
        sol_amount: number;
        spl_amount: number;
        creation_time: number;
        msg_id: number;
        parent_msgid: number;
        extra_key: string;
        extra_id?: number | null | undefined;
    } & import("mongoose").DefaultTimestampProps & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }) | null>;
    findLastOne: (props: any) => Promise<(import("mongoose").Document<unknown, {}, {
        username: string;
        chat_id: number;
        wallet_address: string;
        mint: string;
        sol_amount: number;
        spl_amount: number;
        creation_time: number;
        msg_id: number;
        parent_msgid: number;
        extra_key: string;
        extra_id?: number | null | undefined;
    } & import("mongoose").DefaultTimestampProps, {}, {
        timestamps: true;
    }> & {
        username: string;
        chat_id: number;
        wallet_address: string;
        mint: string;
        sol_amount: number;
        spl_amount: number;
        creation_time: number;
        msg_id: number;
        parent_msgid: number;
        extra_key: string;
        extra_id?: number | null | undefined;
    } & import("mongoose").DefaultTimestampProps & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }) | null>;
    find: (props: any) => Promise<(import("mongoose").Document<unknown, {}, {
        username: string;
        chat_id: number;
        wallet_address: string;
        mint: string;
        sol_amount: number;
        spl_amount: number;
        creation_time: number;
        msg_id: number;
        parent_msgid: number;
        extra_key: string;
        extra_id?: number | null | undefined;
    } & import("mongoose").DefaultTimestampProps, {}, {
        timestamps: true;
    }> & {
        username: string;
        chat_id: number;
        wallet_address: string;
        mint: string;
        sol_amount: number;
        spl_amount: number;
        creation_time: number;
        msg_id: number;
        parent_msgid: number;
        extra_key: string;
        extra_id?: number | null | undefined;
    } & import("mongoose").DefaultTimestampProps & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    })[]>;
    updateOne: (props: any) => Promise<(import("mongoose").Document<unknown, {}, {
        username: string;
        chat_id: number;
        wallet_address: string;
        mint: string;
        sol_amount: number;
        spl_amount: number;
        creation_time: number;
        msg_id: number;
        parent_msgid: number;
        extra_key: string;
        extra_id?: number | null | undefined;
    } & import("mongoose").DefaultTimestampProps, {}, {
        timestamps: true;
    }> & {
        username: string;
        chat_id: number;
        wallet_address: string;
        mint: string;
        sol_amount: number;
        spl_amount: number;
        creation_time: number;
        msg_id: number;
        parent_msgid: number;
        extra_key: string;
        extra_id?: number | null | undefined;
    } & import("mongoose").DefaultTimestampProps & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }) | null>;
    findOneAndUpdate: (props: any) => Promise<(import("mongoose").Document<unknown, {}, {
        username: string;
        chat_id: number;
        wallet_address: string;
        mint: string;
        sol_amount: number;
        spl_amount: number;
        creation_time: number;
        msg_id: number;
        parent_msgid: number;
        extra_key: string;
        extra_id?: number | null | undefined;
    } & import("mongoose").DefaultTimestampProps, {}, {
        timestamps: true;
    }> & {
        username: string;
        chat_id: number;
        wallet_address: string;
        mint: string;
        sol_amount: number;
        spl_amount: number;
        creation_time: number;
        msg_id: number;
        parent_msgid: number;
        extra_key: string;
        extra_id?: number | null | undefined;
    } & import("mongoose").DefaultTimestampProps & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }) | null>;
    upsertByUsernameMsgId: (username: string, msg_id: number, data: any) => Promise<import("mongoose").Document<unknown, {}, {
        username: string;
        chat_id: number;
        wallet_address: string;
        mint: string;
        sol_amount: number;
        spl_amount: number;
        creation_time: number;
        msg_id: number;
        parent_msgid: number;
        extra_key: string;
        extra_id?: number | null | undefined;
    } & import("mongoose").DefaultTimestampProps, {}, {
        timestamps: true;
    }> & {
        username: string;
        chat_id: number;
        wallet_address: string;
        mint: string;
        sol_amount: number;
        spl_amount: number;
        creation_time: number;
        msg_id: number;
        parent_msgid: number;
        extra_key: string;
        extra_id?: number | null | undefined;
    } & import("mongoose").DefaultTimestampProps & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }>;
    deleteOne: (props: any) => Promise<(import("mongoose").Document<unknown, {}, {
        username: string;
        chat_id: number;
        wallet_address: string;
        mint: string;
        sol_amount: number;
        spl_amount: number;
        creation_time: number;
        msg_id: number;
        parent_msgid: number;
        extra_key: string;
        extra_id?: number | null | undefined;
    } & import("mongoose").DefaultTimestampProps, {}, {
        timestamps: true;
    }> & {
        username: string;
        chat_id: number;
        wallet_address: string;
        mint: string;
        sol_amount: number;
        spl_amount: number;
        creation_time: number;
        msg_id: number;
        parent_msgid: number;
        extra_key: string;
        extra_id?: number | null | undefined;
    } & import("mongoose").DefaultTimestampProps & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }) | null>;
};
//# sourceMappingURL=msglog.service.d.ts.map