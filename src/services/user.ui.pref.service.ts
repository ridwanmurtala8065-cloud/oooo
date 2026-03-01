import redisClient from "./redis";

export type PriorityMode = "Fast" | "Turbo" | "Ultra" | "Custom";
export type LanguageCode = "en" | "zh" | "ru" | "ko" | "ja" | "id";

export type UserUiPrefs = {
  priority_mode: PriorityMode;
  custom_priority_fee_sol?: number;

  // Used when MEV Protect is enabled (e.g., Jito / private relays). Displayed in Settings (Pro).
  mev_tip_sol: number;

  mev_protect_buys: boolean;
  mev_protect_sells: boolean;

  confirm_trades: boolean;
  sell_protection: boolean;
  show_tokens: boolean;

  pnl_cards: boolean;
  chart_preview: boolean;

  language: LanguageCode;
  advanced_mode: boolean;
};

const keyFor = (username: string) => `${username}_ui_prefs`;

const defaults: UserUiPrefs = {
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

export const UserUiPrefService = {
  get: async (username: string): Promise<UserUiPrefs> => {
    const key = keyFor(username);
    const v = await redisClient.get(key);
    if (!v) return { ...defaults };
    try {
      const parsed = JSON.parse(v) as Partial<UserUiPrefs>;
      return { ...defaults, ...parsed };
    } catch {
      return { ...defaults };
    }
  },

  set: async (username: string, prefs: Partial<UserUiPrefs>) => {
    const current = await UserUiPrefService.get(username);
    const next = { ...current, ...prefs };
    await redisClient.set(keyFor(username), JSON.stringify(next));
  },
};
