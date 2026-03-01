export declare const ReferralService: {
    generateReferralCode: (username: string) => string;
    getReferralStats: (username: string) => Promise<{
        referralCode: any;
        referredCount: number;
        referralEarned: number;
        cashbackEarned: number;
    }>;
    getReferralLink: (username: string, botUsername?: string) => Promise<string | null>;
    getAvailableRewards: (username: string) => Promise<{
        cashbackAvailable: number;
        referralAvailable: number;
        totalAvailable: number;
    }>;
    markRewardsWithdrawn: (username: string, txSignature: string, amount: number, rewardTypes?: ("CASHBACK" | "REFERRAL")[]) => Promise<{
        success: boolean;
        error?: undefined;
    } | {
        success: boolean;
        error: string;
    }>;
    getLeaderboard: (metric?: "VOLUME" | "ROI" | "REFERRAL", limit?: number, offset?: number) => Promise<any[]>;
    addVolumeAndRewards: (username: string, notional: number, refReward: number, cashback: number) => Promise<{
        success: boolean;
        error?: undefined;
    } | {
        success: boolean;
        error: string;
    }>;
};
//# sourceMappingURL=referral.rewards.service.d.ts.map