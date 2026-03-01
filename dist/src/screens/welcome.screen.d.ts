import TelegramBot from "node-telegram-bot-api";
export declare const welcomeKeyboardList: {
    text: string;
    command: string;
}[][];
export declare const WelcomeScreenHandler: (bot: TelegramBot, msg: TelegramBot.Message) => Promise<void>;
export declare const welcomeGuideHandler: (bot: TelegramBot, msg: TelegramBot.Message, replaceId?: number) => Promise<void>;
//# sourceMappingURL=welcome.screen.d.ts.map