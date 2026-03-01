import TelegramBot, { CallbackQuery, Message } from "node-telegram-bot-api";
export declare const renderDcaOrdersScreen: (bot: TelegramBot, chatId: number, messageId: number, username: string) => Promise<void>;
export declare const renderDcaWizard: (bot: TelegramBot, chatId: number, messageId: number, username: string) => Promise<void>;
export declare const handleDcaCallback: (bot: TelegramBot, callbackQuery: CallbackQuery, data: any) => Promise<void>;
export declare const handleDcaText: (bot: TelegramBot, msg: Message, username: string) => Promise<boolean>;
//# sourceMappingURL=dca.flow.d.ts.map