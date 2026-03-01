import { InlineKeyboardMarkup, InlineKeyboardButton } from "node-telegram-bot-api";

export const separatorLine = () => "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━";

export const twoCol = (a: InlineKeyboardButton, b: InlineKeyboardButton) => [a, b];
export const single = (a: InlineKeyboardButton) => [a];

export const kbRow = (row: InlineKeyboardButton[]) => row;

export const buildKeyboard = (rows: InlineKeyboardButton[][]): InlineKeyboardMarkup => ({ inline_keyboard: rows });

export const actionButton = (text: string, callback_data: string): InlineKeyboardButton => ({ text, callback_data });

export const backRefreshRow = () => [ actionButton("⬅️ Back", "home_dashboard"), actionButton("🔄 Refresh", "refresh") ];
export const dismissButton = () => actionButton("❌ Dismiss message", "dismiss_message");

export default { separatorLine, twoCol, single, kbRow, buildKeyboard, actionButton };