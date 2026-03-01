import TelegramBot, { CallbackQuery } from "node-telegram-bot-api";
export declare const renderSniperScreen: (bot: TelegramBot, chatId: number, messageId: number, username: string) => Promise<void>;
export declare const handleSniperCallbacks: (bot: TelegramBot, callbackQuery: CallbackQuery, data: any) => Promise<void>;
export declare const handleSniperText: (bot: TelegramBot, msg: any, username: string) => Promise<boolean>;
export default renderSniperScreen;
//# sourceMappingURL=sniper.flow.d.ts.map