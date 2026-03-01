"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.startLimitOrderEngine = void 0;
const node_cron_1 = __importDefault(require("node-cron"));
const crypto_1 = __importDefault(require("crypto"));
const limit_order_model_1 = require("../models/limit.order.model");
const user_service_1 = require("./user.service");
const wallet_service_1 = require("./wallet.service");
const token_metadata_1 = require("./token.metadata");
const jupiter_service_1 = require("./jupiter.service");
const spl_token_1 = require("@solana/spl-token");
const MAX_RETRIES = 3;
const COOLDOWN_MS = 10000; // check cooldown per order
const LOCK_STALE_MS = 60000; // if executing flag stuck, allow reclaim after 60s
const startLimitOrderEngine = (bot) => {
    const jup = jupiter_service_1.jupiterService;
    const LIMIT_CRON = process.env.LIMIT_CRON_EXPR || "*/30 * * * * *"; // default every 30s
    node_cron_1.default.schedule(LIMIT_CRON, async () => {
        const now = Date.now();
        try {
            const due = await limit_order_model_1.LimitOrderModel.find({
                is_active: true,
                is_paused: false,
                status: "active",
                $or: [{ next_check_at: { $lte: now } }, { next_check_at: 0 }],
            })
                .limit(50)
                .lean();
            for (const o of due) {
                // cooldown (avoid spam)
                await limit_order_model_1.LimitOrderModel.updateOne({ _id: o._id }, { $set: { next_check_at: now + COOLDOWN_MS } });
                // skip if executing and not stale
                if (o.executing && Number(o.exec_started_at || 0) + LOCK_STALE_MS > now)
                    continue;
                const username = o.username;
                const user = await user_service_1.UserService.findOne({ username });
                if (!user?.private_key || !user?.wallet_address)
                    continue;
                let ov;
                try {
                    ov = await token_metadata_1.TokenService.getTokenOverview(o.token_mint);
                }
                catch {
                    continue;
                }
                const price = Number(ov?.price || 0);
                const mcap = Number(ov?.market_cap || ov?.mcap || 0);
                const cur = o.trigger_type === "MCAP" ? mcap : price;
                if (!cur || cur <= 0)
                    continue;
                const trig = Number(o.trigger_value || 0);
                if (!trig || trig <= 0)
                    continue;
                const hit = o.side === "BUY" ? cur <= trig : cur >= trig;
                if (!hit)
                    continue;
                // idempotency / lock: atomically mark executing
                const execNonce = crypto_1.default.randomUUID();
                const locked = await limit_order_model_1.LimitOrderModel.findOneAndUpdate({
                    _id: o._id,
                    is_active: true,
                    status: "active",
                    is_paused: false,
                    $or: [
                        { executing: false },
                        { executing: { $exists: false } },
                        { exec_started_at: { $lte: now - LOCK_STALE_MS } },
                    ],
                }, { $set: { executing: true, exec_nonce: execNonce, exec_started_at: now } }, { new: true }).lean();
                if (!locked)
                    continue;
                const slippagePct = Math.max(0.5, Number(locked.slippage_bps || 1000) / 100); // %
                const gasValue = 0;
                try {
                    let swapRes;
                    if (locked.side === "BUY") {
                        const amtSol = Number(locked.amount_sol || 0);
                        if (amtSol <= 0)
                            throw new Error("Invalid buy amount");
                        swapRes = await jup.swapToken(await wallet_service_1.WalletService.getActivePrivateKey(username), spl_token_1.NATIVE_MINT.toString(), locked.token_mint, 9, amtSol, slippagePct, gasValue, user.burn_fee ?? true, username, false, "LIMIT");
                    }
                    else {
                        const accounts = await token_metadata_1.TokenService.getTokenAccounts((await wallet_service_1.WalletService.getActiveWallet(username)).address);
                        const acc = accounts.find((a) => a.mint === locked.token_mint);
                        const tokenAmt = Number(acc?.amount || 0);
                        if (tokenAmt <= 0)
                            throw new Error("No token balance");
                        const pct = Math.min(100, Math.max(1, Number(locked.sell_percent || 100))) / 100;
                        const sellAmt = tokenAmt * pct;
                        const dec = Number(ov?.decimals || 9);
                        swapRes = await jup.swapToken(await wallet_service_1.WalletService.getActivePrivateKey(username), locked.token_mint, spl_token_1.NATIVE_MINT.toString(), dec, sellAmt, slippagePct, gasValue, user.burn_fee ?? true, username, false, "LIMIT");
                    }
                    if (!swapRes || !swapRes.signature)
                        throw new Error("Swap failed or no signature");
                    await limit_order_model_1.LimitOrderModel.updateOne({ _id: locked._id, exec_nonce: execNonce }, {
                        $set: {
                            last_run_at: now,
                            status: "filled",
                            is_active: false,
                            last_signature: swapRes.signature,
                            executing: false,
                            last_exec_nonce: execNonce,
                            last_exec_at: now,
                            exec_nonce: "",
                        },
                        $inc: { runs: 1 },
                    });
                    try {
                        if (user.chat_id) {
                            await bot.sendMessage(Number(user.chat_id), `✅ *Limit Order Filled*\n\nToken: \`${locked.token_mint}\`\nSide: *${locked.side}*\nTrigger: *${locked.trigger_type}*\nValue: *${cur}*`, { parse_mode: "Markdown" });
                        }
                    }
                    catch { }
                }
                catch (e) {
                    const retries = Number(locked.retry_count || 0) + 1;
                    const patch = {
                        fail_count: Number(locked.fail_count || 0) + 1,
                        retry_count: retries,
                        last_error: String(e?.message || e),
                        executing: false,
                        last_exec_nonce: execNonce,
                        last_exec_at: now,
                        exec_nonce: "",
                    };
                    if (retries >= MAX_RETRIES) {
                        patch.status = "failed";
                        patch.is_active = false;
                    }
                    await limit_order_model_1.LimitOrderModel.updateOne({ _id: locked._id, exec_nonce: execNonce }, { $set: patch });
                    try {
                        if (user.chat_id && retries >= MAX_RETRIES) {
                            await bot.sendMessage(Number(user.chat_id), `❌ *Limit Order Failed*\n\nToken: \`${locked.token_mint}\`\nSide: *${locked.side}*\nReason: ${patch.last_error}`, { parse_mode: "Markdown" });
                        }
                    }
                    catch { }
                }
            }
        }
        catch (e) {
            console.error("Limit engine error:", e.message);
            // keep alive
        }
    });
};
exports.startLimitOrderEngine = startLimitOrderEngine;
