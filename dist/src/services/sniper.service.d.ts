export declare const SniperService: {
    startQuickSniper: (username: string) => Promise<{
        success: boolean;
        message: string;
        orderId?: undefined;
    } | {
        success: boolean;
        message: string;
        orderId: import("mongoose").Types.ObjectId;
    }>;
    startCustomSniper: (username: string, params: any) => Promise<{
        success: boolean;
        message: string;
        orderId?: undefined;
    } | {
        success: boolean;
        message: string;
        orderId: import("mongoose").Types.ObjectId;
    }>;
};
export default SniperService;
//# sourceMappingURL=sniper.service.d.ts.map