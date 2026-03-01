import TelegramBot, { CallbackQuery } from "node-telegram-bot-api";
export declare const renderPositionsScreen: (bot: TelegramBot, chatId: number, messageId: number, username: string) => Promise<void>;
export declare const renderPositionDetail: (bot: TelegramBot, chatId: number, messageId: number, username: string, mint: string) => Promise<void>;
export declare const handlePositionsCallback: (bot: TelegramBot, callbackQuery: CallbackQuery, data: any) => Promise<void>;
export declare const handlePositionsCallbacks: (bot: any, callbackMessage: any, data: any) => Promise<void>;
//# sourceMappingURL=positions.flow.d.ts.map