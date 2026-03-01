import TelegramBot from "node-telegram-bot-api";
export declare const renderBuyEnterToken: (bot: TelegramBot, chatId: number, messageId: number, username: string | undefined) => Promise<void>;
export declare const renderBuyTokenOverview: (bot: TelegramBot, chatId: number, messageId: number, username: string | undefined, mint: string, selectedAmount?: number) => Promise<void>;
export declare const handleBuyTokenInput: (bot: TelegramBot, msg: TelegramBot.Message) => Promise<boolean>;
export declare const renderBuyConfirm: (bot: TelegramBot, chatId: number, messageId: number, username: string, mint: string, amount: number) => Promise<void>;
export declare const handleBuyCallbacks: (bot: TelegramBot, callbackMessage: TelegramBot.Message, data: any) => Promise<void>;
/**
 * Display buy success message with trade details
 * Called after a successful buy transaction is confirmed and recorded
 */
export declare const renderBuySuccess: (bot: TelegramBot, chatId: number, username: string, tradeData: any) => Promise<TelegramBot.Message>;
//# sourceMappingURL=buy.flow.d.ts.map