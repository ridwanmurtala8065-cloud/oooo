"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserUiPrefService = void 0;
const redis_1 = __importDefault(require("./redis"));
const keyFor = (username) => `${username}_ui_prefs`;
const defaults = {
    priority_mode: "Fast",
    custom_priority_fee_sol: undefined,
    mev_tip_sol: 0.002,
    mev_protect_buys: false,
    mev_protect_sells: false,
    confirm_trades: true,
    sell_protection: false,
    show_tokens: true,
    pnl_cards: true,
    chart_preview: true,
    language: "en",
    advanced_mode: false,
};
exports.UserUiPrefService = {
    get: async (username) => {
        const key = keyFor(username);
        const v = await redis_1.default.get(key);
        if (!v)
            return { ...defaults };
        try {
            const parsed = JSON.parse(v);
            return { ...defaults, ...parsed };
        }
        catch {
            return { ...defaults };
        }
    },
    set: async (username, prefs) => {
        const current = await exports.UserUiPrefService.get(username);
        const next = { ...current, ...prefs };
        await redis_1.default.set(keyFor(username), JSON.stringify(next));
    },
};
