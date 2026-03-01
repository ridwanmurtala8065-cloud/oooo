"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.startSniperEngine = void 0;
const node_cron_1 = __importDefault(require("node-cron"));
const sniper_order_model_1 = require("../models/sniper.order.model");
const user_service_1 = require("./user.service");
const wallet_service_1 = require("./wallet.service");
const jupiter_service_1 = require("./jupiter.service");
const token_metadata_1 = require("./token.metadata");
const spl_token_1 = require("@solana/spl-token");
const LOCK_STALE_MS = 30000;
const MAX_CONSEC_FAIL = 3;
// Track recent price/volume history for pattern detection (in-memory cache per token)
const tokenMetricsCache = new Map();
const getTriggerEvaluation = async (locked, tokenMint) => {
    try {
        // INSTANT always triggers immediately
        if (locked.type === "INSTANT")
            return true;
        // Get current token overview
        const ov = await token_metadata_1.TokenService.getTokenOverview(tokenMint);
        if (!ov)
            return false;
        const now = Date.now();
        const cacheKey = tokenMint;
        let cached = tokenMetricsCache.get(cacheKey);
        // Initialize cache on first check
        if (!cached) {
            cached = {
                createdAt: now,
                initialPrice: Number(ov.price || 0),
                initialVolume: Number(ov.volume_24h || 0),
                initialHolders: Number(ov.holders || 0),
                priceCheckpoints: [{ time: now, price: Number(ov.price || 0) }],
            };
            tokenMetricsCache.set(cacheKey, cached);
        }
        const currentPrice = Number(ov.price || 0);
        const currentVolume = Number(ov.volume_24h || 0);
        const currentHolders = Number(ov.holders || 0);
        // MC trigger: check market cap threshold
        if (locked.type === "MC" || locked.trigger_type === "mc") {
            const mc = Number(ov.market_cap || ov.market_cap_usd || 0);
            if (mc > 0 && locked.trigger_value && mc >= Number(locked.trigger_value))
                return true;
        }
        // PRICE_BREAKOUT: trigger if price increased by X% from initial
        if (locked.trigger_type === "price_breakout" && locked.trigger_value) {
            const breakoutPct = Number(locked.trigger_value); // e.g., 15 for 15% increase
            const pctChange = ((currentPrice - cached.initialPrice) / cached.initialPrice) * 100;
            if (pctChange >= breakoutPct)
                return true;
        }
        // VOLUME_SURGE: trigger if volume is X% above baseline
        if (locked.trigger_type === "volume_surge" && locked.trigger_value) {
            const surgeThreshold = Number(locked.trigger_value); // e.g., 2 for 2x volume
            if (currentVolume > 0 && cached.initialVolume > 0) {
                const volumeRatio = currentVolume / cached.initialVolume;
                if (volumeRatio >= surgeThreshold)
                    return true;
            }
        }
        // HOLDER_ACCUMULATION: trigger if holder count increased by X amount
        if (locked.trigger_type === "holder_accumulation" && locked.trigger_value) {
            const holderThreshold = Number(locked.trigger_value); // e.g., 50 new holders
            const newHolders = currentHolders - cached.initialHolders;
            if (newHolders >= holderThreshold)
                return true;
        }
        // RETRACE: buy on pullback after initial spike (price rose then pulled back by X%)
        if (locked.trigger_type === "retrace" && locked.trigger_value) {
            const retraceThreshold = Number(locked.trigger_value); // e.g., 8 for 8% pullback
            // Find peak price in last checks
            const recentCheckpoints = cached.priceCheckpoints.slice(-10);
            const peakPrice = Math.max(...recentCheckpoints.map((c) => c.price));
            // Current price is Y% below peak
            if (peakPrice > currentPrice) {
                const pullbackPct = ((peakPrice - currentPrice) / peakPrice) * 100;
                if (pullbackPct >= retraceThreshold)
                    return true;
            }
        }
        // Update price checkpoint history
        if (cached.priceCheckpoints.length === 0 || now - cached.priceCheckpoints[cached.priceCheckpoints.length - 1].time > 30000) {
            cached.priceCheckpoints.push({ time: now, price: currentPrice });
            // Keep only last 20 checkpoints
            if (cached.priceCheckpoints.length > 20)
                cached.priceCheckpoints.shift();
        }
        return false;
    }
    catch (e) {
        return false;
    }
};
const startSniperEngine = (bot) => {
    const jup = jupiter_service_1.jupiterService;
    const SNIPER_CRON = process.env.SNIPER_CRON_EXPR || "*/10 * * * * *"; // default every 10s
    node_cron_1.default.schedule(SNIPER_CRON, async () => {
        try {
            const now = Date.now();
            const due = await sniper_order_model_1.SniperOrderModel.find({ is_active: true, is_paused: false, status: "active" }).limit(50).lean();
            for (const o of due) {
                // lock
                const execNonce = `${now}_${Math.random().toString(16).slice(2)}`;
                const locked = await sniper_order_model_1.SniperOrderModel.findOneAndUpdate({
                    _id: o._id,
                    is_active: true,
                    is_paused: false,
                    status: "active",
                    $or: [{ executing: false }, { executing: { $exists: false } }, { exec_started_at: { $lte: now - LOCK_STALE_MS } }]
                }, { $set: { executing: true, exec_nonce: execNonce, exec_started_at: now } }, { new: true }).lean();
                if (!locked)
                    continue;
                const username = locked.username;
                const user = await user_service_1.UserService.findOne({ username });
                if (!user) {
                    await sniper_order_model_1.SniperOrderModel.updateOne({ _id: locked._id, exec_nonce: execNonce }, { $set: { executing: false, exec_nonce: "" } });
                    continue;
                }
                const priv = await wallet_service_1.WalletService.getActivePrivateKey(username);
                const wallet = await wallet_service_1.WalletService.getActiveWallet(username);
                try {
                    // Evaluate trigger conditions
                    const shouldRun = await getTriggerEvaluation(locked, locked.token_mint);
                    if (!shouldRun) {
                        // release lock
                        await sniper_order_model_1.SniperOrderModel.updateOne({ _id: locked._id, exec_nonce: execNonce }, { $set: { executing: false, exec_nonce: "", last_error: "Not triggered" } });
                        continue;
                    }
                    // execute swap: buy token with SOL
                    const slippagePct = Math.max(0.5, Number(locked.slippage_bps || 1000) / 100);
                    const res = await jup.swapToken(priv, spl_token_1.NATIVE_MINT.toString(), locked.token_mint, 9, Number(locked.amount_sol || 0), slippagePct, 0, user.burn_fee ?? true, username, false, "SNIPER");
                    if (!res || !res.signature) {
                        throw new Error("Swap failed or no signature");
                    }
                    // success - clean up cache
                    tokenMetricsCache.delete(locked.token_mint);
                    await sniper_order_model_1.SniperOrderModel.updateOne({ _id: locked._id, exec_nonce: execNonce }, { $set: { status: "filled", executing: false, exec_nonce: "", last_error: "", last_signature: res.signature } });
                }
                catch (e) {
                    const fails = (locked.attempts || 0) + 1;
                    const patch = {
                        attempts: fails,
                        last_error: String(e?.message || e),
                        executing: false,
                        exec_nonce: "",
                    };
                    if (fails >= (locked.retry_cap || MAX_CONSEC_FAIL)) {
                        patch.status = "failed";
                        patch.is_paused = true;
                        tokenMetricsCache.delete(locked.token_mint);
                    }
                    await sniper_order_model_1.SniperOrderModel.updateOne({ _id: locked._id, exec_nonce: execNonce }, { $set: patch });
                }
            }
        }
        catch (e) {
            console.error("Sniper engine error:", e.message);
            // swallow
        }
    });
};
exports.startSniperEngine = startSniperEngine;
