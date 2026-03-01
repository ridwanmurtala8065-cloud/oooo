import TelegramBot, { CallbackQuery } from "node-telegram-bot-api";
export declare const renderReferralScreen: (bot: TelegramBot, chatId: number, messageId: number, username: string) => Promise<void>;
export declare const renderWithdrawScreen: (bot: TelegramBot, chatId: number, messageId: number, username: string) => Promise<void>;
export declare const renderLeaderboardScreen: (bot: TelegramBot, chatId: number, messageId: number, metric?: "VOLUME" | "REFERRAL", page?: number) => Promise<void>;
export declare const handleReferralCallback: (bot: TelegramBot, callbackQuery: CallbackQuery, data: any) => Promise<void>;
export declare const handleReferralText: (bot: TelegramBot, msg: any, username: string) => Promise<boolean>;
//# sourceMappingURL=referral.flow.d.ts.map