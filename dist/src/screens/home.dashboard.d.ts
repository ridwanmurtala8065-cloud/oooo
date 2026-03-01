import TelegramBot, { InlineKeyboardMarkup } from "node-telegram-bot-api";
export type ScreenId = "HOME_DASHBOARD" | "BUY_ENTER_TOKEN" | "BUY_TOKEN_OVERVIEW" | "BUY_CONFIRM" | "SELL_SELECT_TOKEN" | "SELL_TOKEN_OVERVIEW" | "SELL_CONFIRM" | "POSITIONS" | "POSITION_DETAIL" | "WATCHLIST" | "LIMIT_ORDERS" | "DCA_ORDERS" | "COPY_TRADE" | "SNIPER" | "SETTINGS" | "WALLETS" | "WITHDRAW" | "REFERRAL" | "LEADERBOARD" | "HELP";
export declare const SCREEN_ROUTE_COMMAND = "screen_route";
export declare const screenRouteCb: (screen_id: ScreenId, action?: string, extra?: any) => string;
export declare const getHomeDashboardText: (chatId: number) => Promise<string>;
export declare const getHelpText: () => string;
export declare const homeDashboardKeyboard: () => InlineKeyboardMarkup;
export declare const renderHomeDashboard: (bot: TelegramBot, chatId: number, messageId?: number) => Promise<void>;
export declare const screenRouterHandler: (bot: TelegramBot, callbackMessage: TelegramBot.Message, data: {
    screen_id: ScreenId;
    action?: string;
    [k: string]: any;
}) => Promise<void>;
//# sourceMappingURL=home.dashboard.d.ts.map