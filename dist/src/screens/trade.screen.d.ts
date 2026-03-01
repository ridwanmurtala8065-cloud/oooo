import TelegramBot from "node-telegram-bot-api";
export declare const buyCustomAmountScreenHandler: (bot: TelegramBot, msg: TelegramBot.Message) => Promise<void>;
export declare const sellCustomAmountScreenHandler: (bot: TelegramBot, msg: TelegramBot.Message) => Promise<void>;
export declare const setSlippageScreenHandler: (bot: TelegramBot, msg: TelegramBot.Message) => Promise<void>;
export declare const buyHandler: (bot: TelegramBot, msg: TelegramBot.Message, amount: number, reply_message_id?: number) => Promise<void>;
export declare const autoBuyHandler: (bot: TelegramBot, msg: TelegramBot.Message, user: any, mint: string, amount: number, sol_amount: number, gasvalue: number, slippage: number) => Promise<void>;
export declare const sellHandler: (bot: TelegramBot, msg: TelegramBot.Message, percent: number, reply_message_id?: number) => Promise<void>;
export declare const setSlippageHandler: (bot: TelegramBot, msg: TelegramBot.Message, percent: number, reply_message_id: number) => Promise<void>;
export declare const feeHandler: (total_fee_in_sol: number, total_fee_in_token: number, username: string, pk: string, mint: string, isToken2022: boolean) => Promise<void>;
//# sourceMappingURL=trade.screen.d.ts.map