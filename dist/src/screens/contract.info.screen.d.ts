import TelegramBot from "node-telegram-bot-api";
export declare const inline_keyboards: {
    text: string;
    command: string;
}[][];
export declare const contractInfoScreenHandler: (bot: TelegramBot, msg: TelegramBot.Message, mint: string, switchBtn?: string, fromPosition?: boolean) => Promise<void>;
export declare const refreshHandler: (bot: TelegramBot, msg: TelegramBot.Message) => Promise<void>;
//# sourceMappingURL=contract.info.screen.d.ts.map