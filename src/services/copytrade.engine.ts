import TelegramBot from "node-telegram-bot-api";
import { PublicKey } from "@solana/web3.js";
import { CopyTradeModel } from "../models/copy.trade.model";
import PositionModel from "../models/position.model";
import { UserService } from "./user.service";
import { WalletService } from "./wallet.service";
import { TokenService } from "./token.metadata";
import { jupiterService } from "./jupiter.service";
import { UserTradeSettingService } from "./user.trade.setting.service";
import { NATIVE_MINT } from "@solana/spl-token";
import { connection } from "../config";

type DetectedSwap = {
  signature: string;
  action: "BUY" | "SELL";
  mint: string;
  solSpent: number;      // for BUY
  sellPct: number;       // for SELL (0..1)
};

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

const detectSwapFromParsedTx = async (wallet: string, signature: string): Promise<DetectedSwap | null> => {
  const tx = await connection.getParsedTransaction(signature, { maxSupportedTransactionVersion: 0 });
  if (!tx || !tx.meta) return null;

  const keys = tx.transaction.message.accountKeys;
  const idx = keys.findIndex((k: any) => String(k.pubkey || k) === wallet);
  if (idx < 0) return null;

  const preLam = tx.meta.preBalances?.[idx] ?? 0;
  const postLam = tx.meta.postBalances?.[idx] ?? 0;
  const solDiff = (postLam - preLam) / 1_000_000_000; // + means received SOL

  // Analyze token balance deltas for owner wallet
  const pre = tx.meta.preTokenBalances || [];
  const post = tx.meta.postTokenBalances || [];

  const deltas: Record<string, { pre: number; post: number; delta: number }> = {};
  for (const b of pre) {
    if (b.owner !== wallet) continue;
    const mint = b.mint;
    const amt = Number(b.uiTokenAmount?.uiAmount || 0);
    deltas[mint] = { pre: amt, post: 0, delta: 0 };
  }
  for (const b of post) {
    if (b.owner !== wallet) continue;
    const mint = b.mint;
    const amt = Number(b.uiTokenAmount?.uiAmount || 0);
    if (!deltas[mint]) deltas[mint] = { pre: 0, post: amt, delta: 0 };
    deltas[mint].post = amt;
  }
  for (const mint of Object.keys(deltas)) {
    deltas[mint].delta = deltas[mint].post - deltas[mint].pre;
  }

  // pick biggest magnitude delta token mint (excluding SOL)
  const sorted = Object.entries(deltas).sort((a, b) => Math.abs(b[1].delta) - Math.abs(a[1].delta));
  const top = sorted[0];
  if (!top) return null;

  const mint = top[0];
  const d = top[1];

  // BUY heuristic: spent SOL (negative solDiff) and received token (delta>0)
  if (solDiff < -0.00001 && d.delta > 0.0000001) {
    return { signature, action: "BUY", mint, solSpent: Math.abs(solDiff), sellPct: 0 };
  }

  // SELL heuristic: received SOL (positive solDiff) and spent token (delta<0)
  if (solDiff > 0.00001 && d.delta < -0.0000001) {
    const sold = Math.abs(d.delta);
    const preAmt = d.pre > 0 ? d.pre : sold;
    const pct = clamp(sold / preAmt, 0, 1);
    return { signature, action: "SELL", mint, solSpent: 0, sellPct: pct };
  }

  return null;
};

const getTokenDecimals = async (mint: string): Promise<number> => {
  try {
    const ov: any = await TokenService.getTokenOverview(mint);
    const dec = Number((ov as any)?.decimals);
    if (!Number.isNaN(dec) && dec > 0 && dec <= 18) return dec;
  } catch {}
  return 9;
};

const shouldSkipToken = async (mint: string): Promise<boolean> => {
  // Best-effort safety checks (do not hard fail)
  try {
    const ov: any = await TokenService.getTokenOverview(mint);
    if (!ov) return true;
    const liq = Number((ov as any)?.liquidity || 0);
    if (liq > 0 && liq < 2000) return true; // skip very low liquidity by default
  } catch {}
  return false;
};

export const startCopyTradeEngine = (bot: TelegramBot) => {
  const jup = jupiterService;

  // Poll every 12 seconds (safe default). Disabled during tests to avoid open handles
  if (process.env.NODE_ENV !== 'test') {
    setInterval(async () => {
    try {
      const copies: any[] = await CopyTradeModel.find({ is_active: true, is_paused: false }).lean();
      if (!copies.length) return;

      for (const c of copies) {
        const username = c.username;
        const target = c.target_wallet;
        const lastSig = String(c.last_seen_signature || "");

        // Pull latest signatures for target wallet
        let sigs: any[] = [];
        try {
          sigs = await connection.getSignaturesForAddress(new PublicKey(target), { limit: 10 });
        } catch (e: any) {
          console.error(`Error fetching signatures for ${target}:`, e.message);
          continue;
        }
        if (!sigs.length) continue;

        // Determine which signatures are new
        const newSigs: string[] = [];
        for (const s of sigs) {
          if (!s?.signature) continue;
          if (lastSig && s.signature === lastSig) break;
          newSigs.push(s.signature);
        }
        if (!newSigs.length) continue;

        // Process oldest first
        newSigs.reverse();

        for (const sig of newSigs) {
          const detected = await detectSwapFromParsedTx(target, sig);
          if (!detected) continue;

          if (await shouldSkipToken(detected.mint)) continue;

          const user: any = await UserService.findOne({ username });
          if (!user?.private_key || !user?.wallet_address) continue;

          const defaultAmt = Number(c.default_copy_amount_sol || 0.5);
          const maxPos = Number(c.max_position_sol || 2);

          // settings
          const slip = await UserTradeSettingService.getSlippage(username);
          const slippage = Number(slip?.slippage || 10);

          const gasSetting = await UserTradeSettingService.getGas(username);
          const gasValue = UserTradeSettingService.getGasValue(gasSetting);

          const isToken2022 = false; // best-effort; your swap services already detect in flows

          if (detected.action === "BUY") {
            const buySol = Math.min(defaultAmt, detected.solSpent > 0 ? detected.solSpent : defaultAmt);

            // balance check
            const bal = await TokenService.getSOLBalance((await WalletService.getActiveWallet(username)).address, true);
            if (bal < buySol) continue;

            // max position check (based on stored position.sol_amount)
            const pos: any = await PositionModel.findOne({ mint: detected.mint, wallet_address: (await WalletService.getActiveWallet(username)).address }).lean();
            const spentAlready = Number(pos?.sol_amount || 0);
            if (spentAlready + buySol > maxPos) continue;

            // Execute copy buy (SOL -> token)
            const buyRes = await jup.swapToken(
              await WalletService.getActivePrivateKey(username),
              NATIVE_MINT.toString(),
              detected.mint,
              9,
              buySol,
              slippage,
              gasValue,
              user.burn_fee ?? true,
              username,
              isToken2022,
              "COPY"
            );

            if (buyRes && buyRes.signature) {
              try {
                await bot.sendMessage(
                  Number(user.chat_id || 0),
                  `🧠 CopyTrade BUY\nMint: \`${detected.mint}\`\nAmount: *${buySol.toFixed(4)} SOL*\nTx: \`${buyRes.signature}\``,
                  { parse_mode: "Markdown" }
                );
              } catch {}
            }
          }

          if (detected.action === "SELL") {
            // Mirror sell as % of user's holdings
            const accounts = await TokenService.getTokenAccounts((await WalletService.getActiveWallet(username)).address);
            const acc = accounts.find((a: any) => a.mint === detected.mint);
            const userTokenAmt = Number(acc?.amount || 0);
            if (userTokenAmt <= 0) continue;

            const pct = clamp(detected.sellPct || 1, 0, 1);
            const sellAmt = userTokenAmt * pct;
            if (sellAmt <= 0) continue;

            const dec = await getTokenDecimals(detected.mint);

            const sellRes = await jup.swapToken(
              await WalletService.getActivePrivateKey(username),
              detected.mint,
              NATIVE_MINT.toString(),
              dec,
              sellAmt,
              slippage,
              gasValue,
              user.burn_fee ?? true,
              username,
              isToken2022,
              "COPY"
            );

            if (sellRes && sellRes.signature) {
              try {
                await bot.sendMessage(
                  Number(user.chat_id || 0),
                  `🧠 CopyTrade SELL\nMint: \`${detected.mint}\`\nAmount: *${sellAmt.toFixed(4)}* (${Math.round(pct * 100)}%)\nTx: \`${sellRes.signature}\``,
                  { parse_mode: "Markdown" }
                );
              } catch {}
            }
          }
        }

        // Update last seen signature to newest processed
        const newest = newSigs[newSigs.length - 1];
        await CopyTradeModel.updateOne({ _id: c._id }, { $set: { last_seen_signature: newest } });
      }
    } catch (e: any) {
      // keep engine alive
      console.log("copytrade engine error:", e.message);
    }
    }, 12_000);
  }
};