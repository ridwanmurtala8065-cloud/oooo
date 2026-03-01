"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FeeService = void 0;
const web3_js_1 = require("@solana/web3.js");
const bs58_1 = __importDefault(require("bs58"));
const referral_service_1 = require("./referral.service");
const stats_aggregator_1 = require("./stats.aggregator");
const config_1 = require("../config");
const spl_token_1 = require("@solana/spl-token");
const user_service_1 = require("./user.service");
// Import models for fee tracking
try {
    var { FeeRecordModel } = require("../models/fee.model");
    var { RewardLedgerModel } = require("../models/reward.ledger");
}
catch (e) {
    console.warn("Fee tracking models not yet initialized");
}
const NORMAL_FEE_RATE = 0.009; // 0.9%
const REFERRED_FEE_RATE = 0.0085; // 0.85%
const CASHBACK_PCT = 0.05; // 5% of fee
const REFERRAL_PCT = 0.20; // 20% of fee
const PLATFORM_PCT = 0.75; // 75% of fee
class FeeService {
    async getFeeInstructions(total_fee_in_sol, total_fee_in_token, username, pk, mint, isToken2022) {
        try {
            const wallet = web3_js_1.Keypair.fromSecretKey(bs58_1.default.decode(pk));
            let ref_info = await (0, referral_service_1.get_referral_info)(username);
            console.log("🚀 ~ ref_info:", ref_info);
            // Rewards model:
            // - 75% platform (on-chain to RESERVE_WALLET)
            // - 20% referral (recorded in DB, withdrawable later)
            // - 5% cashback (recorded in DB, withdrawable later)
            // On-chain transfer is kept simple: 100% of fee goes to RESERVE_WALLET.
            const referralFeePercent = 20;
            const cashbackPercent = 5;
            const referralFeeLamports = Number(((total_fee_in_sol * referralFeePercent) / 100).toFixed(0));
            const cashbackLamports = Number(((total_fee_in_sol * cashbackPercent) / 100).toFixed(0));
            const platformLamports = total_fee_in_sol;
            // Record referral + cashback as internal rewards (best-effort)
            try {
                if (ref_info?.referral) {
                    // ref_info.referral_code is the code the trader used to join (maps to referrer's referrer_code)
                    const usedCode = ref_info?.uniquecode || ref_info?.referral_code || "";
                    if (usedCode && referralFeeLamports > 0) {
                        await stats_aggregator_1.StatsAggregator.recordReferralTxn(usedCode, referralFeeLamports / 1000000000);
                    }
                }
                if (cashbackLamports > 0) {
                    await stats_aggregator_1.StatsAggregator.recordCashback(username, cashbackLamports / 1000000000);
                }
            }
            catch (e) { }
            console.log("Fee total:", total_fee_in_sol, total_fee_in_token, referralFeeLamports, cashbackLamports);
            const instructions = [];
            if (platformLamports > 0) {
                instructions.push(web3_js_1.SystemProgram.transfer({
                    fromPubkey: wallet.publicKey,
                    toPubkey: config_1.RESERVE_WALLET,
                    lamports: platformLamports,
                }));
            }
            if (total_fee_in_token) {
                // Burn
                const ata = (0, spl_token_1.getAssociatedTokenAddressSync)(new web3_js_1.PublicKey(mint), wallet.publicKey, true, isToken2022 ? spl_token_1.TOKEN_2022_PROGRAM_ID : spl_token_1.TOKEN_PROGRAM_ID);
                instructions.push((0, spl_token_1.createBurnInstruction)(ata, new web3_js_1.PublicKey(mint), wallet.publicKey, BigInt(total_fee_in_token), [], isToken2022 ? spl_token_1.TOKEN_2022_PROGRAM_ID : spl_token_1.TOKEN_PROGRAM_ID));
            }
            return instructions;
        }
        catch (e) {
            console.log("- Fee handler has issue", e);
            return [];
        }
    }
    // Calculate fee splits for a trade notional (returns amounts in same currency as notional)
    async calculateFee(username, tradeNotional) {
        const user = await user_service_1.UserService.findOne({ username });
        const referred_by = user?.referred_by_code || null;
        // Fee Rates: VIP 0.85%, Referred 0.85%, Normal 0.9%
        const isVIP = user?.is_vip;
        const feeRate = (isVIP || referred_by) ? 0.0085 : 0.009;
        const totalFee = tradeNotional * feeRate;
        const cashback = totalFee * CASHBACK_PCT;
        const referralReward = referred_by ? totalFee * REFERRAL_PCT : 0;
        const platformFee = totalFee - cashback - referralReward;
        return { feeRate, totalFee, cashback, referralReward, platformFee, referred_by };
    }
    // Record fee and reward ledger entries (best-effort)
    async recordTradeFee(feeData) {
        try {
            if (typeof FeeRecordModel !== "undefined") {
                await FeeRecordModel.create({
                    username: feeData.username,
                    tx_signature: feeData.tx_signature,
                    trade_notional: feeData.trade_notional,
                    fee_rate: feeData.fee_rate,
                    total_fee: feeData.total_fee,
                    cashback: feeData.cashback,
                    referral_reward: feeData.referral_reward,
                    platform_fee: feeData.platform_fee,
                    trade_source: feeData.trade_source,
                    side: feeData.side,
                    token_mint: feeData.token_mint,
                    token_symbol: feeData.token_symbol,
                    price_at_execution: feeData.price_at_execution,
                    amount_tokens: feeData.amount_tokens,
                    referred_by: feeData.referred_by,
                    created_at: new Date(),
                });
            }
            if (typeof RewardLedgerModel !== "undefined") {
                // create cashback ledger
                if (feeData.cashback && feeData.cashback > 0) {
                    await RewardLedgerModel.create({ username: feeData.username, reward_type: "CASHBACK", amount: feeData.cashback, status: "AVAILABLE", source_tx: feeData.tx_signature, created_at: new Date() });
                }
                // create referral ledger for referrer
                if (feeData.referral_reward && feeData.referral_reward > 0 && feeData.referred_by) {
                    await RewardLedgerModel.create({ username: feeData.referred_by, reward_type: "REFERRAL", amount: feeData.referral_reward, status: "AVAILABLE", source_tx: feeData.tx_signature, created_at: new Date() });
                }
            }
            return { success: true };
        }
        catch (e) {
            console.error("recordTradeFee failed", e);
            return { success: false, error: String(e) };
        }
    }
}
exports.FeeService = FeeService;
