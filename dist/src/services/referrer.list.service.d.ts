export declare const ReferrerListService: {
    create: (props: any) => Promise<import("mongoose").Document<unknown, {}, {
        chatId: string;
        messageId: string;
        referrer: string;
        channelName: string;
    } & import("mongoose").DefaultTimestampProps, {}, {
        timestamps: true;
    }> & {
        chatId: string;
        messageId: string;
        referrer: string;
        channelName: string;
    } & import("mongoose").DefaultTimestampProps & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }>;
    find: (props: any) => Promise<(import("mongoose").Document<unknown, {}, {
        chatId: string;
        messageId: string;
        referrer: string;
        channelName: string;
    } & import("mongoose").DefaultTimestampProps, {}, {
        timestamps: true;
    }> & {
        chatId: string;
        messageId: string;
        referrer: string;
        channelName: string;
    } & import("mongoose").DefaultTimestampProps & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    })[]>;
    findLastOne: (props: any) => Promise<(import("mongoose").Document<unknown, {}, {
        chatId: string;
        messageId: string;
        referrer: string;
        channelName: string;
    } & import("mongoose").DefaultTimestampProps, {}, {
        timestamps: true;
    }> & {
        chatId: string;
        messageId: string;
        referrer: string;
        channelName: string;
    } & import("mongoose").DefaultTimestampProps & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }) | null>;
};
//# sourceMappingURL=referrer.list.service.d.ts.map