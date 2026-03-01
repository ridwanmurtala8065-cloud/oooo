export type PriorityMode = "Fast" | "Turbo" | "Ultra" | "Custom";
export type LanguageCode = "en" | "zh" | "ru" | "ko" | "ja" | "id";
export type UserUiPrefs = {
    priority_mode: PriorityMode;
    custom_priority_fee_sol?: number;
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
export declare const UserUiPrefService: {
    get: (username: string) => Promise<UserUiPrefs>;
    set: (username: string, prefs: Partial<UserUiPrefs>) => Promise<void>;
};
//# sourceMappingURL=user.ui.pref.service.d.ts.map