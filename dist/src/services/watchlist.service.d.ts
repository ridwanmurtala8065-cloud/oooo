export declare const WatchlistService: {
    add(username: string, mint: string): Promise<import("mongoose").UpdateWriteOpResult>;
    remove(username: string, mint: string): Promise<import("mongodb").DeleteResult>;
    get(username: string): Promise<(import("mongoose").FlattenMaps<import("../models/watchlist.model").Watchlist> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    })[]>;
    setPriceAlert(username: string, mint: string, price: number): Promise<import("mongoose").UpdateWriteOpResult>;
    setMcAlert(username: string, mint: string, mc: number): Promise<import("mongoose").UpdateWriteOpResult>;
};
//# sourceMappingURL=watchlist.service.d.ts.map