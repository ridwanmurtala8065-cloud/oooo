export interface FeatureFlags {
    DEV_MODE: boolean;
    TEST_MODE: boolean;
    DRY_RUN: boolean;
    MOCK_PRICES: boolean;
    DCA_ENGINE_ENABLED: boolean;
    SNIPER_ENGINE_ENABLED: boolean;
    COPYTRADE_ENGINE_ENABLED: boolean;
    LIMIT_ENGINE_ENABLED: boolean;
    MAX_TRADE_SIZE_SOL: number;
    MAX_SLIPPAGE_BPS: number;
    DAILY_LOSS_LIMIT_SOL: number;
    JITO_BUNDLE_ENABLED: boolean;
    JITO_TIP_BPS: number;
    JITO_MAX_RETRIES: number;
    DETAILED_LOGGING: boolean;
    PERFORMANCE_TRACING: boolean;
    ERROR_RECOVERY_ENABLED: boolean;
}
declare class FeatureFlagManager {
    private flags;
    constructor();
    get<K extends keyof FeatureFlags>(key: K): FeatureFlags[K];
    set<K extends keyof FeatureFlags>(key: K, value: FeatureFlags[K]): void;
    getAll(): FeatureFlags;
    validateTradeSize(solAmount: number): {
        valid: boolean;
        reason?: string;
    };
    validateSlippage(slippageBps: number): {
        valid: boolean;
        reason?: string;
    };
    private logConfiguration;
}
export declare const FeatureFlags: FeatureFlagManager;
export default FeatureFlags;
//# sourceMappingURL=feature.flags.d.ts.map