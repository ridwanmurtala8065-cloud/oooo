"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.PositionPnlService = void 0;
const trade_model_1 = __importStar(require("../models/trade.model"));
const token_metadata_1 = require("./token.metadata");
const safeNum = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);
const computeFromTrades = async (username, mint) => {
    const trades = await trade_model_1.default.find({ username, mint })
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
        if (typ === trade_model_1.TradeTypeEnum.BUY) {
            if (spl > 0 && usd > 0) {
                const newCost = usd; // user spent SOL => cost
                qty += spl;
                costBasis += newCost;
            }
        }
        else if (typ === trade_model_1.TradeTypeEnum.SELL) {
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
exports.PositionPnlService = {
    // compute a single token position PnL from trade history + live price
    getPosition: async (username, mint) => {
        const base = await computeFromTrades(username, mint);
        let symbol = mint.slice(0, 4) + "…" + mint.slice(-4);
        let price = 0;
        try {
            const ov = await token_metadata_1.TokenService.getTokenOverview(mint);
            symbol = String(ov?.symbol || symbol).toUpperCase();
            price = safeNum(ov?.price, 0);
        }
        catch { }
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
    getAllPositions: async (username) => {
        const mints = await trade_model_1.default.distinct("mint", { username });
        const out = [];
        for (const mint of mints) {
            const p = await exports.PositionPnlService.getPosition(username, mint);
            if (p.qty > 0)
                out.push(p);
        }
        // sort by value desc
        out.sort((a, b) => (b.value_usd || 0) - (a.value_usd || 0));
        return out;
    },
    // totals across entire wallet (includes closed positions realized pnl)
    getPortfolioSummary: async (username) => {
        const TradeModel = (await Promise.resolve().then(() => __importStar(require("../models/trade.model")))).default;
        const mints = await TradeModel.distinct("mint", { username });
        let realized = 0;
        let unrealized = 0;
        let valueUsd = 0;
        for (const mint of mints) {
            // reuse internal computeFromTrades by calling getPosition (for open positions),
            // but also include realized for closed positions
            const base = await (async () => {
                // inline computeFromTrades copy (kept local for accuracy)
                const trades = await TradeModel.find({ username, mint }).sort({ creation_time: 1, nonce: 1 }).lean();
                let qty = 0;
                let costBasis = 0;
                let realizedLocal = 0;
                for (const t of trades) {
                    const typ = t.trade_type;
                    const spl = Number(t.spl_amount || 0);
                    const sol = Number(t.sol_amount || 0);
                    const solPrice = Number(t.sol_price || 0);
                    const usd = sol * solPrice;
                    if (typ === trade_model_1.TradeTypeEnum.BUY) {
                        if (spl > 0 && usd > 0) {
                            qty += spl;
                            costBasis += usd;
                        }
                    }
                    else if (typ === trade_model_1.TradeTypeEnum.SELL) {
                        if (spl > 0 && usd > 0 && qty > 0) {
                            const sellQty = Math.min(spl, qty);
                            const avg = qty > 0 ? costBasis / qty : 0;
                            const costRemoved = avg * sellQty;
                            realizedLocal += usd - costRemoved;
                            qty -= sellQty;
                            costBasis -= costRemoved;
                            if (qty <= 1e-12) {
                                qty = 0;
                                costBasis = 0;
                            }
                        }
                    }
                }
                return { qty, costBasis, realizedLocal };
            })();
            realized += base.realizedLocal;
            if (base.qty > 0) {
                let price = 0;
                try {
                    const ov = await token_metadata_1.TokenService.getTokenOverview(mint);
                    price = Number(ov?.price || 0);
                }
                catch { }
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
    getTradeHistory: async (username, mint, page = 0, pageSize = 10) => {
        const q = { username };
        if (mint)
            q.mint = mint;
        const total = await trade_model_1.default.countDocuments(q);
        const trades = await trade_model_1.default.find(q)
            .sort({ creation_time: -1, nonce: -1 })
            .skip(page * pageSize)
            .limit(pageSize)
            .lean();
        // To compute per-trade realized pnl, we need forward-ordered series.
        // We'll compute full running avg for the mint scope (or each mint separately if mint not provided).
        // For simplicity and accuracy: if mint provided, compute series for that mint; else compute per mint independent (no cross-mint blending).
        let running = {};
        if (mint) {
            // build running state up to each trade by scanning all trades ascending once
            const asc = await trade_model_1.default.find({ username, mint }).sort({ creation_time: 1, nonce: 1 }).lean();
            running[mint] = { qty: 0, cost: 0 };
            const pnlBySig = {};
            for (const t of asc) {
                const st = running[mint];
                const spl = safeNum(t.spl_amount, 0);
                const usd = safeNum(t.sol_amount, 0) * safeNum(t.sol_price, 0);
                if (t.trade_type === trade_model_1.TradeTypeEnum.BUY) {
                    st.qty += spl;
                    st.cost += usd;
                }
                else if (t.trade_type === trade_model_1.TradeTypeEnum.SELL) {
                    const sellQty = Math.min(spl, st.qty);
                    const avg = st.qty > 0 ? st.cost / st.qty : 0;
                    const costRemoved = avg * sellQty;
                    const realized = usd - costRemoved;
                    pnlBySig[String(t.signature || "")] = realized;
                    st.qty -= sellQty;
                    st.cost -= costRemoved;
                    if (st.qty <= 1e-12) {
                        st.qty = 0;
                        st.cost = 0;
                    }
                }
            }
            return { total, trades, pnlBySig, page, pageSize };
        }
        else {
            // no mint: compute pnl by signature per mint (SELL only)
            const mints = await trade_model_1.default.distinct("mint", { username });
            const pnlBySig = {};
            for (const mnt of mints) {
                const asc = await trade_model_1.default.find({ username, mint: mnt }).sort({ creation_time: 1, nonce: 1 }).lean();
                running[mnt] = { qty: 0, cost: 0 };
                for (const t of asc) {
                    const st = running[mnt];
                    const spl = safeNum(t.spl_amount, 0);
                    const usd = safeNum(t.sol_amount, 0) * safeNum(t.sol_price, 0);
                    if (t.trade_type === trade_model_1.TradeTypeEnum.BUY) {
                        st.qty += spl;
                        st.cost += usd;
                    }
                    else if (t.trade_type === trade_model_1.TradeTypeEnum.SELL) {
                        const sellQty = Math.min(spl, st.qty);
                        const avg = st.qty > 0 ? st.cost / st.qty : 0;
                        const costRemoved = avg * sellQty;
                        pnlBySig[String(t.signature || "")] = usd - costRemoved;
                        st.qty -= sellQty;
                        st.cost -= costRemoved;
                        if (st.qty <= 1e-12) {
                            st.qty = 0;
                            st.cost = 0;
                        }
                    }
                }
            }
            return { total, trades, pnlBySig, page, pageSize };
        }
    },
};
