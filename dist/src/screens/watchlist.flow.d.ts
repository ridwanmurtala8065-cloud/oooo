import TelegramBot, { CallbackQuery, Message } from "node-telegram-bot-api";
export declare const renderWatchlistScreen: (bot: TelegramBot, chatId: number, messageId: number, username: string) => Promise<void>;
export declare const renderWatchTokenScreen: (bot: TelegramBot, chatId: number, messageId: number, username: string, mint: string) => Promise<void>;
export declare const promptWatchInput: (bot: TelegramBot, chatId: number, messageId: number, title: string, cancelCb: string) => Promise<void>;
export declare const handleWatchlistCallback: (bot: TelegramBot, callbackQuery: CallbackQuery, data: any) => Promise<void>;
export declare const handleWatchlistTextInput: (bot: TelegramBot, msg: Message) => Promise<boolean>;
//# sourceMappingURL=watchlist.flow.d.ts.map