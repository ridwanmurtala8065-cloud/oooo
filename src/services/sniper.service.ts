import { SniperOrderModel } from "../models/sniper.order.model";
import { UserService } from "./user.service";

export const SniperService = {
  startQuickSniper: async (username: string) => {
    try {
      const user: any = await UserService.findOne({ username });
      if (!user) return { success: false, message: "User not found" };

      // Default quick sniper parameters
      const amount = 0.5; // default 0.5 SOL

      const order = await SniperOrderModel.create({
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
    } catch (e: any) {
      return { success: false, message: String(e?.message || e) };
    }
  },

  startCustomSniper: async (username: string, params: any) => {
    try {
      const user: any = await UserService.findOne({ username });
      if (!user) return { success: false, message: "User not found" };

      if (!params || !params.mint) return { success: false, message: "Missing token mint" };

      const order = await SniperOrderModel.create({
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
    } catch (e: any) {
      return { success: false, message: String(e?.message || e) };
    }
  },
};

export default SniperService;
