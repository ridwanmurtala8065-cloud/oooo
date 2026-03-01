import TelegramBot, { CallbackQuery } from "node-telegram-bot-api";
export declare const renderTradeHistory: (bot: TelegramBot, chatId: number, messageId: number, username: string, mint?: string, page?: number) => Promise<void>;
export declare const handleTradeHistoryCallback: (bot: TelegramBot, callbackQuery: CallbackQuery, data: any) => Promise<void>;
//# sourceMappingURL=trade.history.d.ts.map