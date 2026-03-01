import TelegramBot, { CallbackQuery, Message } from "node-telegram-bot-api";
export declare const renderCopyTradeScreen: (bot: TelegramBot, chatId: number, messageId: number, username: string) => Promise<void>;
export declare const renderCopyTradeListScreen: (bot: TelegramBot, chatId: number, messageId: number, username: string) => Promise<void>;
export declare const renderCopyTradeDetailScreen: (bot: TelegramBot, chatId: number, messageId: number, username: string, walletId: string) => Promise<void>;
export declare const renderCopyTradeSettings: (bot: TelegramBot, chatId: number, messageId: number, username: string, walletId: string) => Promise<void>;
export declare const handleCopyTradeCallback: (bot: TelegramBot, callbackQuery: CallbackQuery, data: any) => Promise<void>;
export declare const handleCopyTradeText: (bot: TelegramBot, msg: Message, username: string) => Promise<boolean>;
//# sourceMappingURL=copytrade.flow.d.ts.map