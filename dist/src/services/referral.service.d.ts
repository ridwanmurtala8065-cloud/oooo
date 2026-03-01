export type ReferralData = {
    username: string;
    uniquecode: string;
    busdpayout: string;
    solpayout: string;
    schedule: number;
};
export type ReferralProfits = {
    total_profit: number;
    available_profit: number;
    total_txns: number;
};
export declare const get_referral_info: (username: string) => Promise<{
    referral: boolean;
    referral_option?: undefined;
    uniquecode?: undefined;
    referral_address?: undefined;
    referral_link?: undefined;
} | {
    referral: boolean;
    referral_option: number;
    uniquecode: string;
    referral_address: string | undefined;
    referral_link: string;
}>;
export declare const get_referrer_info: (username: string) => Promise<{
    uniquecode: string;
    schedule: string;
}>;
export declare const get_referral_num: (uniquecode: string) => Promise<{
    num: number;
}>;
export declare const get_referral_amount: (uniquecode: string) => Promise<{
    totalAmount: number;
}>;
export declare const getReferralList: () => Promise<any>;
export declare const update_channel_id: (username: string, idx: number, channelId: string) => Promise<null>;
export declare const checkReferralFeeSent: (total_fee_in_sol: number, username: string) => Promise<true | undefined>;
//# sourceMappingURL=referral.service.d.ts.map