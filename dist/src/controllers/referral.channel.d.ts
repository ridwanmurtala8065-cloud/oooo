export declare const ReferralChannelController: {
    create: (creator: string, channel_name: string, chat_id: string, referral_code: string) => Promise<void>;
    findById: (props: any) => Promise<(import("mongoose").Document<unknown, {}, {
        chat_id: string;
        referral_code: string;
        channel_name: string;
        creator: string;
    } & import("mongoose").DefaultTimestampProps, {}, {
        timestamps: true;
    }> & {
        chat_id: string;
        referral_code: string;
        channel_name: string;
        creator: string;
    } & import("mongoose").DefaultTimestampProps & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }) | null>;
    findOne: (props: any) => Promise<(import("mongoose").Document<unknown, {}, {
        chat_id: string;
        referral_code: string;
        channel_name: string;
        creator: string;
    } & import("mongoose").DefaultTimestampProps, {}, {
        timestamps: true;
    }> & {
        chat_id: string;
        referral_code: string;
        channel_name: string;
        creator: string;
    } & import("mongoose").DefaultTimestampProps & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }) | null>;
    findLastOne: (props: any) => Promise<(import("mongoose").Document<unknown, {}, {
        chat_id: string;
        referral_code: string;
        channel_name: string;
        creator: string;
    } & import("mongoose").DefaultTimestampProps, {}, {
        timestamps: true;
    }> & {
        chat_id: string;
        referral_code: string;
        channel_name: string;
        creator: string;
    } & import("mongoose").DefaultTimestampProps & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }) | null>;
    find: (props: any) => Promise<(import("mongoose").Document<unknown, {}, {
        chat_id: string;
        referral_code: string;
        channel_name: string;
        creator: string;
    } & import("mongoose").DefaultTimestampProps, {}, {
        timestamps: true;
    }> & {
        chat_id: string;
        referral_code: string;
        channel_name: string;
        creator: string;
    } & import("mongoose").DefaultTimestampProps & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    })[]>;
    updateOne: (props: any) => Promise<(import("mongoose").Document<unknown, {}, {
        chat_id: string;
        referral_code: string;
        channel_name: string;
        creator: string;
    } & import("mongoose").DefaultTimestampProps, {}, {
        timestamps: true;
    }> & {
        chat_id: string;
        referral_code: string;
        channel_name: string;
        creator: string;
    } & import("mongoose").DefaultTimestampProps & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }) | null>;
    deleteOne: (props: any) => Promise<(import("mongoose").Document<unknown, {}, {
        chat_id: string;
        referral_code: string;
        channel_name: string;
        creator: string;
    } & import("mongoose").DefaultTimestampProps, {}, {
        timestamps: true;
    }> & {
        chat_id: string;
        referral_code: string;
        channel_name: string;
        creator: string;
    } & import("mongoose").DefaultTimestampProps & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }) | null>;
};
//# sourceMappingURL=referral.channel.d.ts.map