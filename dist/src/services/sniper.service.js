"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SniperService = void 0;
const sniper_order_model_1 = require("../models/sniper.order.model");
const user_service_1 = require("./user.service");
exports.SniperService = {
    startQuickSniper: async (username) => {
        try {
            const user = await user_service_1.UserService.findOne({ username });
            if (!user)
                return { success: false, message: "User not found" };
            // Default quick sniper parameters
            const amount = 0.5; // default 0.5 SOL
            const order = await sniper_order_model_1.SniperOrderModel.create({
                username,
                token_mint: "",
                type: "INSTANT",
                amount_sol: amount,
                slippage_bps: 1500,
                priority_mode: "TURBO",
                shield_enabled: true,
                mev_protect: true,
                confirm_trades: false,
                is_active: true,
                status: "active",
            });
            return { success: true, message: "Quick sniper scheduled", orderId: order._id };
        }
        catch (e) {
            return { success: false, message: String(e?.message || e) };
        }
    },
    startCustomSniper: async (username, params) => {
        try {
            const user = await user_service_1.UserService.findOne({ username });
            if (!user)
                return { success: false, message: "User not found" };
            if (!params || !params.mint)
                return { success: false, message: "Missing token mint" };
            const order = await sniper_order_model_1.SniperOrderModel.create({
                username,
                token_mint: params.mint,
                type: params.type || "INSTANT",
                trigger_type: params.trigger_type || "none",
                trigger_value: params.trigger_value || 0,
                amount_sol: Number(params.size || params.amount || 0.5),
                slippage_bps: Number(params.slippage_bps || 1000),
                priority_mode: params.priority_mode || "FAST",
                shield_enabled: params.shield_enabled !== undefined ? Boolean(params.shield_enabled) : true,
                mev_protect: params.mev_protect !== undefined ? Boolean(params.mev_protect) : true,
                confirm_trades: params.confirm_trades !== undefined ? Boolean(params.confirm_trades) : false,
                is_active: true,
                status: "active",
            });
            return { success: true, message: "Custom sniper created", orderId: order._id };
        }
        catch (e) {
            return { success: false, message: String(e?.message || e) };
        }
    },
};
exports.default = exports.SniperService;
