"use strict";
// Feature Flags & Configuration Manager
// Dev mode toggles, testing utilities, and production safety switches
Object.defineProperty(exports, "__esModule", { value: true });
exports.FeatureFlags = void 0;
const defaultFlags = {
    // Development & Testing
    DEV_MODE: process.env.NODE_ENV === "development",
    TEST_MODE: process.env.TEST_MODE === "true",
    DRY_RUN: process.env.DRY_RUN === "true",
    MOCK_PRICES: process.env.MOCK_PRICES === "true",
    // Engine Control
    DCA_ENGINE_ENABLED: process.env.DCA_ENGINE_ENABLED !== "false",
    SNIPER_ENGINE_ENABLED: process.env.SNIPER_ENGINE_ENABLED !== "false",
    COPYTRADE_ENGINE_ENABLED: process.env.COPYTRADE_ENGINE_ENABLED !== "false",
    LIMIT_ENGINE_ENABLED: process.env.LIMIT_ENGINE_ENABLED !== "false",
    // Safety Limits
    MAX_TRADE_SIZE_SOL: Number(process.env.MAX_TRADE_SIZE_SOL || "100"),
    MAX_SLIPPAGE_BPS: Number(process.env.MAX_SLIPPAGE_BPS || "2000"),
    DAILY_LOSS_LIMIT_SOL: Number(process.env.DAILY_LOSS_LIMIT_SOL || "1000"),
    // Jito Settings
    JITO_BUNDLE_ENABLED: process.env.JITO_BUNDLE_ENABLED !== "false",
    JITO_TIP_BPS: Number(process.env.JITO_TIP_BPS || "100"),
    JITO_MAX_RETRIES: Number(process.env.JITO_MAX_RETRIES || "3"),
    // Monitoring
    DETAILED_LOGGING: process.env.DETAILED_LOGGING === "true" || process.env.NODE_ENV === "development",
    PERFORMANCE_TRACING: process.env.PERFORMANCE_TRACING === "true",
    ERROR_RECOVERY_ENABLED: process.env.ERROR_RECOVERY_ENABLED !== "false",
};
class FeatureFlagManager {
    constructor() {
        this.flags = { ...defaultFlags };
        this.logConfiguration();
    }
    // Get a flag value
    get(key) {
        return this.flags[key];
    }
    // Set a flag value at runtime
    set(key, value) {
        this.flags[key] = value;
        if (this.flags.DETAILED_LOGGING) {
            console.log(`[FeatureFlags] Set ${key} = ${value}`);
        }
    }
    // Get all flags
    getAll() {
        return { ...this.flags };
    }
    // Check if trade is allowed based on safety limits
    validateTradeSize(solAmount) {
        if (solAmount > this.flags.MAX_TRADE_SIZE_SOL) {
            return {
                valid: false,
                reason: `Trade size ${solAmount} SOL exceeds MAX_TRADE_SIZE_SOL (${this.flags.MAX_TRADE_SIZE_SOL})`,
            };
        }
        return { valid: true };
    }
    // Check if slippage is acceptable
    validateSlippage(slippageBps) {
        if (slippageBps > this.flags.MAX_SLIPPAGE_BPS) {
            return {
                valid: false,
                reason: `Slippage ${slippageBps} BPS exceeds MAX_SLIPPAGE_BPS (${this.flags.MAX_SLIPPAGE_BPS})`,
            };
        }
        return { valid: true };
    }
    // Log configuration on startup
    logConfiguration() {
        if (this.flags.DETAILED_LOGGING) {
            console.log("[FeatureFlags] Configuration:");
            console.log(`  DEV_MODE: ${this.flags.DEV_MODE}`);
            console.log(`  TEST_MODE: ${this.flags.TEST_MODE}`);
            console.log(`  DRY_RUN: ${this.flags.DRY_RUN}`);
            console.log(`  MAX_TRADE_SIZE_SOL: ${this.flags.MAX_TRADE_SIZE_SOL}`);
            console.log(`  JITO_BUNDLE_ENABLED: ${this.flags.JITO_BUNDLE_ENABLED}`);
            console.log(`  ERROR_RECOVERY_ENABLED: ${this.flags.ERROR_RECOVERY_ENABLED}`);
        }
    }
}
exports.FeatureFlags = new FeatureFlagManager();
exports.default = exports.FeatureFlags;
