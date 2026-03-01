// Feature Flags & Configuration Manager
// Dev mode toggles, testing utilities, and production safety switches

import { readFileSync } from "fs";
import path from "path";

export interface FeatureFlags {
  // Development & Testing
  DEV_MODE: boolean; // If true, enables verbose logging and test overrides
  TEST_MODE: boolean; // If true, uses test wallets and disables real transactions
  DRY_RUN: boolean; // If true, logs all trades without executing
  MOCK_PRICES: boolean; // If true, returns mock token prices
  
  // Engine Control
  DCA_ENGINE_ENABLED: boolean;
  SNIPER_ENGINE_ENABLED: boolean;
  COPYTRADE_ENGINE_ENABLED: boolean;
  LIMIT_ENGINE_ENABLED: boolean;
  
  // Safety Limits
  MAX_TRADE_SIZE_SOL: number; // Reject trades above this (safety circuit breaker)
  MAX_SLIPPAGE_BPS: number; // Reject trades with higher slippage (default 5000 = 50%)
  DAILY_LOSS_LIMIT_SOL: number; // Pause trading if daily loss exceeds this
  
  // Jito Settings
  JITO_BUNDLE_ENABLED: boolean;
  JITO_TIP_BPS: number; // Jito tip in basis points (default 100 = 1%)
  JITO_MAX_RETRIES: number;
  
  // Monitoring
  DETAILED_LOGGING: boolean; // Verbose trade execution logs
  PERFORMANCE_TRACING: boolean; // Enable latency measurements
  ERROR_RECOVERY_ENABLED: boolean; // Auto-recover from transient failures
}

const defaultFlags: FeatureFlags = {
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
  private flags: FeatureFlags;

  constructor() {
    this.flags = { ...defaultFlags };
    this.logConfiguration();
  }

  // Get a flag value
  get<K extends keyof FeatureFlags>(key: K): FeatureFlags[K] {
    return this.flags[key];
  }

  // Set a flag value at runtime
  set<K extends keyof FeatureFlags>(key: K, value: FeatureFlags[K]): void {
    this.flags[key] = value;
    if (this.flags.DETAILED_LOGGING) {
      console.log(`[FeatureFlags] Set ${key} = ${value}`);
    }
  }

  // Get all flags
  getAll(): FeatureFlags {
    return { ...this.flags };
  }

  // Check if trade is allowed based on safety limits
  validateTradeSize(solAmount: number): { valid: boolean; reason?: string } {
    if (solAmount > this.flags.MAX_TRADE_SIZE_SOL) {
      return {
        valid: false,
        reason: `Trade size ${solAmount} SOL exceeds MAX_TRADE_SIZE_SOL (${this.flags.MAX_TRADE_SIZE_SOL})`,
      };
    }
    return { valid: true };
  }

  // Check if slippage is acceptable
  validateSlippage(slippageBps: number): { valid: boolean; reason?: string } {
    if (slippageBps > this.flags.MAX_SLIPPAGE_BPS) {
      return {
        valid: false,
        reason: `Slippage ${slippageBps} BPS exceeds MAX_SLIPPAGE_BPS (${this.flags.MAX_SLIPPAGE_BPS})`,
      };
    }
    return { valid: true };
  }

  // Log configuration on startup
  private logConfiguration(): void {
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

export const FeatureFlags = new FeatureFlagManager();
export default FeatureFlags;
