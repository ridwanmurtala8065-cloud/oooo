import cron from "node-cron";
import TelegramBot from "node-telegram-bot-api";
import WatchlistModel from "../models/watchlist.model";
import { UserService } from "./user.service";
import { TokenService } from "./token.metadata";
import { WatchlistService } from "./watchlist.service";

export const startAlertsCron = (bot: TelegramBot) => {
  // Every 2 minutes
  cron.schedule("*/2 * * * *", async () => {
    try {
      const items = await WatchlistModel.find({
        $or: [{ price_alert: { $gt: 0 } }, { mc_alert: { $gt: 0 } }],
      }).lean();

      for (const it of items) {
        const username = it.username;
        const user: any = await UserService.findOne({ username });
        if (!user?.chat_id) continue;

        const chatId = Number(user.chat_id);
        if (!chatId) continue;

        try {
          const ov = await TokenService.getTokenOverview(it.mint);
          const price = Number(ov?.price || 0);
          const mc = Number(ov?.marketCap || ov?.mcap || ov?.market_cap || 0);

          let hit = false;
          let parts: string[] = [];

          if (Number(it.price_alert) > 0 && price > 0 && price >= Number(it.price_alert)) {
            hit = true;
            parts.push(`💵 Price hit: $${price.toFixed(8)} (target $${Number(it.price_alert).toFixed(8)})`);
            await WatchlistService.setPriceAlert(username, it.mint, 0);
          }

          if (Number(it.mc_alert) > 0 && mc > 0 && mc >= Number(it.mc_alert)) {
            hit = true;
            parts.push(`📊 MC hit: $${mc.toLocaleString()} (target $${Number(it.mc_alert).toLocaleString()})`);
            await WatchlistService.setMcAlert(username, it.mint, 0);
          }

          if (hit) {
            await bot.sendMessage(
              chatId,
              `🔔 *Alert Triggered*\n\nMint: \`${it.mint}\`\n\n${parts.join("\n")}`,
              { parse_mode: "Markdown" }
            );
          }
        } catch {
          // ignore per item
        }
      }
    } catch (e) {
      console.log("alerts cron error");
    }
  });
};