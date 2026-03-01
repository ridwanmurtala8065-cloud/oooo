import TelegramBot from "node-telegram-bot-api";
import { ScreenId } from "./home.dashboard";
export declare const renderSettingsScreen: (bot: TelegramBot, chatId: number, messageId: number, username: string) => Promise<void>;
export declare const handleSettingsCallbacks: (bot: TelegramBot, callbackMessage: TelegramBot.Message, data: {
    screen_id: ScreenId;
    action?: string;
    [k: string]: any;
}) => Promise<void>;
export declare const handleSettingsTextInput: (bot: TelegramBot, msg: TelegramBot.Message) => Promise<boolean>;
//# sourceMappingURL=settings.flow.d.ts.map