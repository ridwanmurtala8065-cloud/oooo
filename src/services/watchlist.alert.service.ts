import TelegramBot from "node-telegram-bot-api";
import { WatchlistService } from "./watchlist.service";
import { TokenService } from "./token.metadata";

const safeNum = (v: any) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

export const WatchlistAlertService = {
  // Checks alerts once and notifies user; clears triggered alerts.
  checkAndNotify: async (bot: TelegramBot, username: string, chatId: number) => {
    const items = await WatchlistService.get(username);
    if (!items.length) {
      await bot.sendMessage(chatId, "👀 Watchlist is empty.");
      return;
    }

    let triggered = 0;

    for (const it of items) {
      const mint = it.mint;
      try {
        const overview = await TokenService.getTokenOverview(mint);
        const price = safeNum((overview as any)?.price);
        const mc = safeNum((overview as any)?.marketCap || (overview as any)?.mc);

        const priceAlert = safeNum((it as any).price_alert);
        const mcAlert = safeNum((it as any).mc_alert);

        let hit = false;
        const parts: string[] = [];

        if (priceAlert > 0 && price > 0 && price >= priceAlert) {
          hit = true;
          parts.push(`💵 Price hit: $${price.toFixed(6)} (>= $${priceAlert})`);
        }
        if (mcAlert > 0 && mc > 0 && mc >= mcAlert) {
          hit = true;
          parts.push(`📊 MC hit: $${Math.round(mc).toLocaleString()} (>= $${mcAlert})`);
        }

        if (hit) {
          triggered += 1;
          await bot.sendMessage(chatId, `🔔 Alert Triggered\n🪙 ${mint}\n${parts.join("\n")}`);
          // Clear only the alerts that triggered (keep the other)
          const upd: any = {};
          if (parts.find(p => p.startsWith("💵"))) upd.price_alert = 0;
          if (parts.find(p => p.startsWith("📊"))) upd.mc_alert = 0;
          if (Object.keys(upd).length) {
            if (upd.price_alert === 0) await WatchlistService.setPriceAlert(username, mint, 0);
            if (upd.mc_alert === 0) await WatchlistService.setMcAlert(username, mint, 0);
          }
        }
      } catch (e) {
        // ignore per token
      }
    }

    if (!triggered) {
      await bot.sendMessage(chatId, "✅ No alerts triggered right now.");
    }
  },
};