// Trade Fee Tier Service (MongoDB)
// Determines fee percent based on user tier.
// Rules:
// - Normal: 0.9%
// - Referred user: 0.85% (user.referred_by set)
// - VIP: 0.85% (user.is_vip true)

import { UserService } from "./user.service";

export const FeeTierService = {
  getUserFeePercent: async (username: string): Promise<number> => {
    try {
      const user = await UserService.findOne({ username });
      if (!user) return 0.009;

      if ((user as any).is_vip) return 0.0085;

      const referredBy = (user as any).referred_by_code;
      if (referredBy && referredBy !== "") return 0.0085;

      return 0.009;
    } catch (e) {
      return 0.009;
    }
  },
};
