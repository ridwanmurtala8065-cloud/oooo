import TelegramBot from "node-telegram-bot-api";
export declare const sendPayoutAddressManageScreen: (bot: TelegramBot, chat: TelegramBot.Chat, message_id: number) => Promise<void>;
export declare const setSOLPayoutAddressHandler: (bot: TelegramBot, chat: TelegramBot.Chat) => Promise<void>;
export declare const backToReferralHomeScreenHandler: (bot: TelegramBot, chat: TelegramBot.Chat, msg: TelegramBot.Message) => Promise<void>;
export declare const refreshPayoutHandler: (bot: TelegramBot, msg: TelegramBot.Message) => Promise<void>;
//# sourceMappingURL=payout.screen.d.ts.map