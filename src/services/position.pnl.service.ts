
import TradeModel, { TradeTypeEnum } from "../models/trade.model";
import { TokenService } from "./token.metadata";

export type PositionPnl = {
  mint: string;
  symbol: string;
  qty: number;
  avg_entry_usd: number;        // per token
  cost_basis_usd: number;       // remaining cost basis
  realized_pnl_usd: number;
  unrealized_pnl_usd: number;
  total_pnl_usd: number;
  value_usd: number;
  current_price_usd: number;
  roi_pct: number;
};

const safeNum = (v: any, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);

const computeFromTrades = async (username: string, mint: string) => {
  const trades: any[] = await TradeModel.find({ username, mint })
    .sort({ creation_time: 1, nonce: 1 })
    .lean();

  let qty = 0;
  let costBasis = 0; // USD cost basis for remaining qty
  let realized = 0;

  for (const t of trades) {
    const typ = t.trade_type;
    const spl = safeNum(t.spl_amount, 0);
    const sol = safeNum(t.sol_amount, 0);
    const solPrice = safeNum(t.sol_price, 0);

    // USD value for the trade (we use SOL leg in USD for consistent accounting)
    const usd = sol * solPrice;

    if (typ === TradeTypeEnum.BUY) {
      if (spl > 0 && usd > 0) {
        const newCost = usd; // user spent SOL => cost
        qty += spl;
        costBasis += newCost;
      }
    } else if (typ === TradeTypeEnum.SELL) {
      if (spl > 0 && usd > 0 && qty > 0) {
        const sellQty = Math.min(spl, qty);
        const avg = qty > 0 ? costBasis / qty : 0;
        const costRemoved = avg * sellQty;
        const proceeds = usd; // received SOL => proceeds
        realized += proceeds - costRemoved;
        qty -= sellQty;
        costBasis -= costRemoved;
        if (qty <= 1e-12) {
          qty = 0;
          costBasis = 0;
        }
      }
    }
  }

  const avgEntry = qty > 0 ? costBasis / qty : 0;
  return { qty, costBasis, realized, avgEntry };
};

export const PositionPnlService = {
  // compute a single token position PnL from trade history + live price
  getPosition: async (username: string, mint: string): Promise<PositionPnl> => {
    const base = await computeFromTrades(username, mint);

    let symbol = mint.slice(0, 4) + "…" + mint.slice(-4);
    let price = 0;
    try {
      const ov: any = await TokenService.getTokenOverview(mint);
      symbol = String(ov?.symbol || symbol).toUpperCase();
      price = safeNum(ov?.price, 0);
    } catch {}

    const valueUsd = base.qty * price;
    const unreal = valueUsd - base.costBasis;
    const total = base.realized + unreal;

    // ROI relative to total invested (realized+costBasis baseline). If no cost basis, ROI uses realized baseline.
    const denom = base.costBasis > 0 ? base.costBasis : Math.max(1e-9, valueUsd);
    const roi = denom > 0 ? (total / denom) * 100 : 0;

    return {
      mint,
      symbol,
      qty: base.qty,
      avg_entry_usd: base.avgEntry,
      cost_basis_usd: base.costBasis,
      realized_pnl_usd: base.realized,
      unrealized_pnl_usd: unreal,
      total_pnl_usd: total,
      value_usd: valueUsd,
      current_price_usd: price,
      roi_pct: roi,
    };
  },

  // compute all non-zero positions for a user
  getAllPositions: async (username: string): Promise<PositionPnl[]> => {
    const mints = await TradeModel.distinct("mint", { username });
    const out: PositionPnl[] = [];
    for (const mint of mints as string[]) {
      const p = await PositionPnlService.getPosition(username, mint);
      if (p.qty > 0) out.push(p);
    }
    // sort by value desc
    out.sort((a, b) => (b.value_usd || 0) - (a.value_usd || 0));
    return out;
  },


  // totals across entire wallet (includes closed positions realized pnl)
  getPortfolioSummary: async (username: string) => {
    const TradeModel = (await import("../models/trade.model")).default;
    const mints = await TradeModel.distinct("mint", { username });

    let realized = 0;
    let unrealized = 0;
    let valueUsd = 0;

    for (const mint of mints as string[]) {
      // reuse internal computeFromTrades by calling getPosition (for open positions),
      // but also include realized for closed positions
      const base = await (async () => {
        // inline computeFromTrades copy (kept local for accuracy)
        const trades: any[] = await TradeModel.find({ username, mint }).sort({ creation_time: 1, nonce: 1 }).lean();
        let qty = 0;
        let costBasis = 0;
        let realizedLocal = 0;
        for (const t of trades) {
          const typ = t.trade_type;
          const spl = Number(t.spl_amount || 0);
          const sol = Number(t.sol_amount || 0);
          const solPrice = Number(t.sol_price || 0);
          const usd = sol * solPrice;

          if (typ === TradeTypeEnum.BUY) {
            if (spl > 0 && usd > 0) { qty += spl; costBasis += usd; }
          } else if (typ === TradeTypeEnum.SELL) {
            if (spl > 0 && usd > 0 && qty > 0) {
              const sellQty = Math.min(spl, qty);
              const avg = qty > 0 ? costBasis / qty : 0;
              const costRemoved = avg * sellQty;
              realizedLocal += usd - costRemoved;
              qty -= sellQty;
              costBasis -= costRemoved;
              if (qty <= 1e-12) { qty = 0; costBasis = 0; }
            }
          }
        }
        return { qty, costBasis, realizedLocal };
      })();

      realized += base.realizedLocal;

      if (base.qty > 0) {
        let price = 0;
        try {
          const ov: any = await TokenService.getTokenOverview(mint);
          price = Number(ov?.price || 0);
        } catch {}
        const v = base.qty * price;
        valueUsd += v;
        unrealized += v - base.costBasis;
      }
    }

    const total = realized + unrealized;
    const roiPct = valueUsd > 0 ? (total / valueUsd) * 100 : 0;

    return {
      realized_usd: realized,
      unrealized_usd: unrealized,
      total_pnl_usd: total,
      value_usd: valueUsd,
      roi_pct: roiPct,
    };
  },

  // trade history with per-trade realized pnl (moving average) and pagination
  getTradeHistory: async (username: string, mint?: string, page = 0, pageSize = 10) => {
    const q: any = { username };
    if (mint) q.mint = mint;

    const total = await TradeModel.countDocuments(q);
    const trades: any[] = await TradeModel.find(q)
      .sort({ creation_time: -1, nonce: -1 })
      .skip(page * pageSize)
      .limit(pageSize)
      .lean();

    // To compute per-trade realized pnl, we need forward-ordered series.
    // We'll compute full running avg for the mint scope (or each mint separately if mint not provided).
    // For simplicity and accuracy: if mint provided, compute series for that mint; else compute per mint independent (no cross-mint blending).
    let running: Record<string, { qty: number; cost: number }> = {};

    if (mint) {
      // build running state up to each trade by scanning all trades ascending once
      const asc: any[] = await TradeModel.find({ username, mint }).sort({ creation_time: 1, nonce: 1 }).lean();
      running[mint] = { qty: 0, cost: 0 };
      const pnlBySig: Record<string, number> = {};
      for (const t of asc) {
        const st = running[mint];
        const spl = safeNum(t.spl_amount, 0);
        const usd = safeNum(t.sol_amount, 0) * safeNum(t.sol_price, 0);
        if (t.trade_type === TradeTypeEnum.BUY) {
          st.qty += spl;
          st.cost += usd;
        } else if (t.trade_type === TradeTypeEnum.SELL) {
          const sellQty = Math.min(spl, st.qty);
          const avg = st.qty > 0 ? st.cost / st.qty : 0;
          const costRemoved = avg * sellQty;
          const realized = usd - costRemoved;
          pnlBySig[String(t.signature || "")] = realized;
          st.qty -= sellQty;
          st.cost -= costRemoved;
          if (st.qty <= 1e-12) { st.qty = 0; st.cost = 0; }
        }
      }
      return { total, trades, pnlBySig, page, pageSize };
    } else {
      // no mint: compute pnl by signature per mint (SELL only)
      const mints = await TradeModel.distinct("mint", { username });
      const pnlBySig: Record<string, number> = {};
      for (const mnt of mints as string[]) {
        const asc: any[] = await TradeModel.find({ username, mint: mnt }).sort({ creation_time: 1, nonce: 1 }).lean();
        running[mnt] = { qty: 0, cost: 0 };
        for (const t of asc) {
          const st = running[mnt];
          const spl = safeNum(t.spl_amount, 0);
          const usd = safeNum(t.sol_amount, 0) * safeNum(t.sol_price, 0);
          if (t.trade_type === TradeTypeEnum.BUY) {
            st.qty += spl; st.cost += usd;
          } else if (t.trade_type === TradeTypeEnum.SELL) {
            const sellQty = Math.min(spl, st.qty);
            const avg = st.qty > 0 ? st.cost / st.qty : 0;
            const costRemoved = avg * sellQty;
            pnlBySig[String(t.signature || "")] = usd - costRemoved;
            st.qty -= sellQty; st.cost -= costRemoved;
            if (st.qty <= 1e-12) { st.qty = 0; st.cost = 0; }
          }
        }
      }
      return { total, trades, pnlBySig, page, pageSize };
    }
  },
};
