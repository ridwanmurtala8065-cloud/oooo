"use strict";
// Trade Fee Tier Service (MongoDB)
// Determines fee percent based on user tier.
// Rules:
// - Normal: 0.9%
// - Referred user: 0.85% (user.referred_by set)
// - VIP: 0.85% (user.is_vip true)
Object.defineProperty(exports, "__esModule", { value: true });
exports.FeeTierService = void 0;
const user_service_1 = require("./user.service");
exports.FeeTierService = {
    getUserFeePercent: async (username) => {
        try {
            const user = await user_service_1.UserService.findOne({ username });
            if (!user)
                return 0.009;
            if (user.is_vip)
                return 0.0085;
            const referredBy = user.referred_by_code;
            if (referredBy && referredBy !== "")
                return 0.0085;
            return 0.009;
        }
        catch (e) {
            return 0.009;
        }
    },
};
