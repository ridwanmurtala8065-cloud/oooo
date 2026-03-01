import TelegramBot, { CallbackQuery, Message } from "node-telegram-bot-api";
export declare const renderWalletsScreen: (bot: TelegramBot, chatId: number, messageId: number, username: string) => Promise<void>;
export declare const renderSecurityScreen: (bot: TelegramBot, chatId: number, messageId: number, username: string) => Promise<void>;
export declare const renderSettingsScreen: (bot: TelegramBot, chatId: number, messageId: number, username: string) => Promise<void>;
export declare const renderTradeHistoryScreen: (bot: TelegramBot, chatId: number, messageId: number, username: string, page?: number) => Promise<void>;
export declare const handleWalletsCallback: (bot: TelegramBot, callbackQuery: CallbackQuery, data: any) => Promise<void>;
export declare const handleSecurityCallback: (bot: TelegramBot, callbackQuery: CallbackQuery, data: any) => Promise<void>;
export declare const handleSettingsCallback: (bot: TelegramBot, callbackQuery: CallbackQuery, data: any) => Promise<void>;
export declare const handleSecurityText: (bot: TelegramBot, msg: Message, username: string) => Promise<boolean>;
//# sourceMappingURL=account.settings.d.ts.map