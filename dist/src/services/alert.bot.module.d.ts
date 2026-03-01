import TelegramBot from "node-telegram-bot-api";
import { ReferralIdenticalType } from "../main";
import { ReferralPlatform } from "./referral.channel.service";
type ReferralChannel = {
    chat_id: string;
    channel_name: string;
};
export type ReferralData = {
    channels: ReferralChannel[];
    referral_code: string;
    creator: string;
    platform: ReferralPlatform;
    schedule: string;
};
export declare const alertbotModule: (bot: TelegramBot) => Promise<void>;
export declare const newReferralChannelHandler: (msg: TelegramBot.Message) => Promise<ReferralIdenticalType | null | undefined>;
export declare const removeReferralChannelHandler: (msg: TelegramBot.Message) => Promise<void>;
export declare const sendAlertForOurChannel: (alertBot: TelegramBot) => Promise<void>;
export {};
//# sourceMappingURL=alert.bot.module.d.ts.map