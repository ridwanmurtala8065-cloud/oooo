"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UiStateService = void 0;
const redis_1 = __importDefault(require("./redis"));
const keyFor = (chatId) => `${chatId}_ui_state`;
exports.UiStateService = {
    set: async (chatId, state, ttlSeconds = 15 * 60) => {
        const key = keyFor(chatId);
        await redis_1.default.set(key, JSON.stringify(state));
        await redis_1.default.expire(key, ttlSeconds);
    },
    get: async (chatId) => {
        const key = keyFor(chatId);
        const v = await redis_1.default.get(key);
        if (!v)
            return null;
        try {
            return JSON.parse(v);
        }
        catch {
            return null;
        }
    },
    clear: async (chatId) => {
        const key = keyFor(chatId);
        await redis_1.default.del(key);
    },
};
