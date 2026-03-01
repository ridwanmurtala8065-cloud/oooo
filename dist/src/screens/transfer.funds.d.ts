import TelegramBot from "node-telegram-bot-api";
export declare const transferFundScreenHandler: (bot: TelegramBot, msg: TelegramBot.Message, replaceId: number) => Promise<void>;
export declare const withdrawButtonHandler: (bot: TelegramBot, msg: TelegramBot.Message, mint: string) => Promise<void>;
export declare const withdrawAddressHandler: (bot: TelegramBot, msg: TelegramBot.Message, receive_address: string, reply_message_id: number) => Promise<void>;
export declare const withdrawHandler: (bot: TelegramBot, msg: TelegramBot.Message, percentstr: string, reply_message_id?: number) => Promise<void>;
export declare const withdrawCustomAmountScreenHandler: (bot: TelegramBot, msg: TelegramBot.Message) => Promise<void>;
export declare const cancelWithdrawHandler: (bot: TelegramBot, msg: TelegramBot.Message) => Promise<void>;
//# sourceMappingURL=transfer.funds.d.ts.map