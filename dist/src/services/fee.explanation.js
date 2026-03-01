"use strict";
// Fee Structure Explanation for UI
// This explains the relationship between Gas, Priority Fees, and Jito Tips
Object.defineProperty(exports, "__esModule", { value: true });
exports.CUSTOM_AMOUNT_HELP = exports.FEE_EXPLANATION = void 0;
exports.FEE_EXPLANATION = {
    PRIORITY_FEE: {
        title: "⚡ Priority Fee (Gas Fee)",
        description: `Also called "Solana Gas" - paid to the RPC validator.
    
• LOW: 0.005 SOL - Standard transactions (slow)
• MEDIUM: 0.02 SOL - Most trades (recommended)
• HIGH: 0.05 SOL - Competitive trading

This determines transaction confirmation speed.`,
    },
    JITO_TIP: {
        title: "🛡️ Jito MEV Protection",
        description: `Separate fee to Jito Labs for MEV-protected bundling.

• LIGHT: 0.0015 SOL - No MEV protection
• SAFE: 0.0045 SOL - Standard MEV protection (recommended)
• TURBO: 0.0075 SOL - Maximum MEV protection

Jito bundles prevent sandwich attacks by hiding your tx.`,
    },
    TOTAL_COST: {
        title: "💰 Total Transaction Cost",
        description: `Priority Fee + Jito Tip = Total Cost

Example (MEDIUM + SAFE):
  Priority: 0.02 SOL
  Jito:     0.0045 SOL
  ────────────────────
  Total:    0.0245 SOL

This both confirms your tx AND protects from MEV attacks.`,
    },
    RECOMMENDATION: {
        title: "✅ Recommended Settings",
        description: `Default (Balanced):
  • Priority Fee: MEDIUM (0.02 SOL)
  • Jito Tip: SAFE (0.0045 SOL)
  • Total: ~0.025 SOL per trade

For Fast Buying:
  • Priority Fee: HIGH (0.05 SOL)
  • Jito Tip: TURBO (0.0075 SOL)
  • Total: ~0.0575 SOL per trade (costs more but faster + safer)

For Slow Markets:
  • Priority Fee: LOW (0.005 SOL)
  • Jito Tip: LIGHT (0.0015 SOL)
  • Total: ~0.0065 SOL per trade (cheaper)`,
    },
};
exports.CUSTOM_AMOUNT_HELP = {
    BUY_CUSTOM: {
        title: "💵 Custom Buy Amount",
        description: `Enter any SOL amount for manual buying (outside presets).

• Must be > 0
• Examples: 0.5, 2.5, 10
• Overrides preset buttons when set`,
    },
    SELL_CUSTOM: {
        title: "📊 Custom Sell Percentage",
        description: `Enter percentage of holdings to sell (0-100%).

• 100% = sell entire position
• 50% = sell half position
• 25% = take profit on quarter of position
• Auto-calculated based on current token balance`,
    },
};
