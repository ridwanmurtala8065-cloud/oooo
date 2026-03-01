import redisClient from "./redis";

export type UiState = {
  screen_id: string;
  chat_id: number;
  message_id: number;
  context?: Record<string, any>;
};

const keyFor = (chatId: number | string) => `${chatId}_ui_state`;

export const UiStateService = {
  set: async (chatId: number | string, state: UiState, ttlSeconds = 15 * 60) => {
    const key = keyFor(chatId);
    await redisClient.set(key, JSON.stringify(state));
    await redisClient.expire(key, ttlSeconds);
  },

  get: async (chatId: number | string): Promise<UiState | null> => {
    const key = keyFor(chatId);
    const v = await redisClient.get(key);
    if (!v) return null;
    try {
      return JSON.parse(v) as UiState;
    } catch {
      return null;
    }
  },

  clear: async (chatId: number | string) => {
    const key = keyFor(chatId);    await redisClient.del(key);
  },
};