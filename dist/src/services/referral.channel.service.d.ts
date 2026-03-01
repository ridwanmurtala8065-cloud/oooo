export declare enum ReferralPlatform {
    TradeBot = 0,
    BridgeBot = 1
}
export declare class ReferralChannelService {
    endpoint: string;
    constructor();
    createReferralChannel(creator: string, referral_code: string): Promise<any>;
    addReferralChannel(data: any): Promise<any>;
    updateReferralChannel(data: any): Promise<any>;
    deleteReferralChannel(data: any): Promise<any>;
    getAllReferralChannels(): Promise<any>;
}
//# sourceMappingURL=referral.channel.service.d.ts.map