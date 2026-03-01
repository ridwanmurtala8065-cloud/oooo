"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.startDcaEngine = void 0;
const node_cron_1 = __importDefault(require("node-cron"));
const dca_order_model_1 = require("../models/dca.order.model");
const user_service_1 = require("./user.service");
const wallet_service_1 = require("./wallet.service");
const token_metadata_1 = require("./token.metadata");
const jupiter_service_1 = require("./jupiter.service");
const spl_token_1 = require("@solana/spl-token");
const MAX_CONSEC_FAIL = 3;
const LOCK_STALE_MS = 60000;
const startDcaEngine = (bot) => {
    const jup = jupiter_service_1.jupiterService;
    const DCA_CRON = process.env.DCA_CRON_EXPR || "0 * * * * *"; // default: once per minute
    node_cron_1.default.schedule(DCA_CRON, async () => {
        const now = Date.now();
        try {
            const due = await dca_order_model_1.DcaOrderModel.find({
                is_active: true,
                is_paused: false,
                status: "active",
                $or: [{ next_run_at: { $lte: now } }, { next_run_at: 0 }],
            })
                .limit(25)
                .lean();
            for (const o of due) {
                // Acquire lock
                const execNonce = `${now}_${Math.random().toString(16).slice(2)}`;
                const locked = await dca_order_model_1.DcaOrderModel.findOneAndUpdate({
                    _id: o._id,
                    is_active: true,
                    is_paused: false,
                    status: "active",
                    $or: [
                        { executing: false },
                        { executing: { $exists: false } },
                        { exec_started_at: { $lte: now - LOCK_STALE_MS } },
                    ],
                }, { $set: { executing: true, exec_nonce: execNonce, exec_started_at: now } }, { new: true }).lean();
                if (!locked)
                    continue;
                const username = locked.username;
                const user = await user_service_1.UserService.findOne({ username });
                if (!user) {
                    await dca_order_model_1.DcaOrderModel.updateOne({ _id: locked._id, exec_nonce: execNonce }, { $set: { executing: false, exec_nonce: "" } });
                    continue;
                }
                const priv = await wallet_service_1.WalletService.getActivePrivateKey(username);
                const wallet = await wallet_service_1.WalletService.getActiveWallet(username);
                const slippagePct = Math.max(0.5, Number(locked.slippage_bps || 1000) / 100);
                const intervalMs = Math.max(1, Number(locked.interval_min || 10)) * 60000;
                try {
                    if (locked.side === "BUY") {
                        const amtSol = Number(locked.amount_per_order_sol || 0);
                        if (amtSol <= 0)
                            throw new Error("Invalid DCA amount");
                        // budget cap (optional)
                        const totalBudget = Number(locked.total_budget_sol || 0);
                        const spent = Number(locked.spent_so_far_sol || 0);
                        if (totalBudget > 0 && spent + amtSol > totalBudget) {
                            await dca_order_model_1.DcaOrderModel.updateOne({ _id: locked._id, exec_nonce: execNonce }, { $set: { status: "completed", is_active: false, executing: false, exec_nonce: "" } });
                            continue;
                        }
                        const res = await jup.swapToken(priv, spl_token_1.NATIVE_MINT.toString(), locked.token_mint, 9, amtSol, slippagePct, 0, user.burn_fee ?? true, username, false, "DCA");
                        if (!res || !res.signature)
                            throw new Error("Swap failed or no signature");
                        await dca_order_model_1.DcaOrderModel.updateOne({ _id: locked._id, exec_nonce: execNonce }, {
                            $set: { next_run_at: now + intervalMs, executing: false, exec_nonce: "", last_error: "", consecutive_failures: 0, last_signature: res.signature },
                            $inc: { executed_orders: 1, spent_so_far_sol: amtSol },
                        });
                    }
                    else {
                        // SELL DCA uses percent_per_slice of current token balance
                        const pct = Math.min(100, Math.max(1, Number(locked.percent_per_slice || 25))) / 100;
                        const accounts = await token_metadata_1.TokenService.getTokenAccounts(wallet.address);
                        const acc = accounts.find((a) => a.mint === locked.token_mint);
                        const tokenAmt = Number(acc?.amount || 0);
                        if (tokenAmt <= 0)
                            throw new Error("No token balance");
                        const ov = await token_metadata_1.TokenService.getTokenOverview(locked.token_mint);
                        const dec = Number(ov?.decimals || 9);
                        const sellAmt = tokenAmt * pct;
                        const res = await jup.swapToken(priv, locked.token_mint, spl_token_1.NATIVE_MINT.toString(), dec, sellAmt, slippagePct, 0, user.burn_fee ?? true, username, false, "DCA");
                        if (!res || !res.signature)
                            throw new Error("Swap failed or no signature");
                        await dca_order_model_1.DcaOrderModel.updateOne({ _id: locked._id, exec_nonce: execNonce }, {
                            $set: { next_run_at: now + intervalMs, executing: false, exec_nonce: "", last_error: "", consecutive_failures: 0, last_signature: res.signature },
                            $inc: { executed_orders: 1 },
                        });
                    }
                }
                catch (e) {
                    const fails = Number(locked.consecutive_failures || 0) + 1;
                    const patch = {
                        consecutive_failures: fails,
                        last_error: String(e?.message || e),
                        executing: false,
                        exec_nonce: "",
                    };
                    if (fails >= MAX_CONSEC_FAIL) {
                        patch.status = "paused";
                        patch.is_paused = true;
                    }
                    else {
                        patch.next_run_at = now + 30000;
                    }
                    await dca_order_model_1.DcaOrderModel.updateOne({ _id: locked._id, exec_nonce: execNonce }, { $set: patch });
                    try {
                        if (user.chat_id && fails >= MAX_CONSEC_FAIL) {
                            await bot.sendMessage(Number(user.chat_id), `❌ *DCA Paused*\n\nReason: ${patch.last_error}`, { parse_mode: "Markdown" });
                        }
                    }
                    catch { }
                }
            }
        }
        catch (e) {
            console.error("DCA engine error:", e.message);
            // keep alive
        }
    });
};
exports.startDcaEngine = startDcaEngine;
