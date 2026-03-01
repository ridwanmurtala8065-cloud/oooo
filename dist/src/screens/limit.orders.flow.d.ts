import TelegramBot, { CallbackQuery, Message } from "node-telegram-bot-api";
export declare const renderLimitOrdersScreen: (bot: TelegramBot, chatId: number, messageId: number, username: string) => Promise<void>;
export declare const handleLimitOrdersCallback: (bot: TelegramBot, callbackQuery: CallbackQuery, data: any) => Promise<void>;
export declare const handleLimitOrdersText: (bot: TelegramBot, msg: Message, username: string) => Promise<boolean>;
//# sourceMappingURL=limit.orders.flow.d.ts.map