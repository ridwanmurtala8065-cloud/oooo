export type UiState = {
    screen_id: string;
    chat_id: number;
    message_id: number;
    context?: Record<string, any>;
};
export declare const UiStateService: {
    set: (chatId: number | string, state: UiState, ttlSeconds?: number) => Promise<void>;
    get: (chatId: number | string) => Promise<UiState | null>;
    clear: (chatId: number | string) => Promise<void>;
};
//# sourceMappingURL=ui.state.service.d.ts.map