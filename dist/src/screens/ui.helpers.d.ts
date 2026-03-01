import { InlineKeyboardMarkup, InlineKeyboardButton } from "node-telegram-bot-api";
export declare const separatorLine: () => string;
export declare const twoCol: (a: InlineKeyboardButton, b: InlineKeyboardButton) => InlineKeyboardButton[];
export declare const single: (a: InlineKeyboardButton) => InlineKeyboardButton[];
export declare const kbRow: (row: InlineKeyboardButton[]) => InlineKeyboardButton[];
export declare const buildKeyboard: (rows: InlineKeyboardButton[][]) => InlineKeyboardMarkup;
export declare const actionButton: (text: string, callback_data: string) => InlineKeyboardButton;
export declare const backRefreshRow: () => InlineKeyboardButton[];
export declare const dismissButton: () => InlineKeyboardButton;
declare const _default: {
    separatorLine: () => string;
    twoCol: (a: InlineKeyboardButton, b: InlineKeyboardButton) => InlineKeyboardButton[];
    single: (a: InlineKeyboardButton) => InlineKeyboardButton[];
    kbRow: (row: InlineKeyboardButton[]) => InlineKeyboardButton[];
    buildKeyboard: (rows: InlineKeyboardButton[][]) => InlineKeyboardMarkup;
    actionButton: (text: string, callback_data: string) => InlineKeyboardButton;
};
export default _default;
//# sourceMappingURL=ui.helpers.d.ts.map