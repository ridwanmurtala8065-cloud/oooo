import TelegramBot from "node-telegram-bot-api";
import { ScreenId } from "./home.dashboard";
type WithdrawStep = "ENTER_ADDRESS" | "ENTER_AMOUNT" | "CONFIRM";
export declare const renderWithdrawScreen: (bot: TelegramBot, chatId: number, messageId: number, step?: WithdrawStep, state?: {
    address?: string;
    amount?: string;
}) => Promise<void>;
export declare const handleWithdrawCallbacks: (bot: TelegramBot, callbackMessage: TelegramBot.Message, data: {
    screen_id: ScreenId;
    action?: string;
    [k: string]: any;
}) => Promise<void>;
export {};
//# sourceMappingURL=withdraw.flow.d.ts.map