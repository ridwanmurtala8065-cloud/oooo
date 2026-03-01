"use strict";
// Withdraw Rewards Engine
// Pays out referral+cashback SOL from the platform fee wallet (reserve) private key.
// IMPORTANT: Set RESERVE_PRIVATE_KEY in env (JSON array or base58) and ensure RESERVE_WALLET matches.
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RewardsWithdrawService = void 0;
const web3_js_1 = require("@solana/web3.js");
const bs58_1 = __importDefault(require("bs58"));
const rewards_withdrawal_model_1 = __importDefault(require("../models/rewards.withdrawal.model"));
const user_service_1 = require("./user.service");
const token_metadata_1 = require("./token.metadata");
const parseReserveKeypair = () => {
    const raw = process.env.RESERVE_PRIVATE_KEY || "";
    if (!raw)
        throw new Error("RESERVE_PRIVATE_KEY not set");
    // Accept JSON array format: [1,2,3,...]
    if (raw.trim().startsWith("[")) {
        const arr = JSON.parse(raw);
        return web3_js_1.Keypair.fromSecretKey(Uint8Array.from(arr));
    }
    // Accept base58 secret key
    return web3_js_1.Keypair.fromSecretKey(bs58_1.default.decode(raw.trim()));
};
exports.RewardsWithdrawService = {
    async withdrawAllToUserWallet(username, toAddress) {
        const user = await user_service_1.UserService.findOne({ username });
        if (!user)
            throw new Error("User not found");
        const referral = Number(user.referral_earnings_sol || 0);
        const cashback = Number(user.cashback_earnings_sol || 0);
        const total = referral + cashback;
        if (total <= 0)
            throw new Error("No rewards available");
        const dest = new web3_js_1.PublicKey(toAddress || user.wallet_address);
        const reserve = parseReserveKeypair();
        const reservePub = reserve.publicKey;
        // Optional safety check: reserve wallet matches env RESERVE_WALLET if set
        if (process.env.RESERVE_WALLET) {
            const expected = new web3_js_1.PublicKey(process.env.RESERVE_WALLET);
            if (!expected.equals(reservePub)) {
                throw new Error("RESERVE_PRIVATE_KEY does not match RESERVE_WALLET");
            }
        }
        const connection = token_metadata_1.TokenService.getConnection();
        const lamports = Math.floor(total * 1000000000);
        const record = await rewards_withdrawal_model_1.default.create({
            username,
            wallet_address: String(toAddress || user.wallet_address),
            amount_sol: total,
            status: "PENDING",
        });
        try {
            const tx = new web3_js_1.Transaction().add(web3_js_1.SystemProgram.transfer({
                fromPubkey: reservePub,
                toPubkey: dest,
                lamports,
            }));
            const sig = await connection.sendTransaction(tx, [reserve], { skipPreflight: false });
            // confirm
            await connection.confirmTransaction(sig, "confirmed");
            // Update balances atomically: set to 0 after success
            await user_service_1.UserService.findAndUpdateOne({ username, retired: false }, { $set: { referral_earnings_sol: 0, cashback_earnings_sol: 0 } });
            await rewards_withdrawal_model_1.default.updateOne({ _id: record._id }, { $set: { status: "SUCCESS", signature: sig } });
            return { signature: sig, amountSol: total };
        }
        catch (e) {
            await rewards_withdrawal_model_1.default.updateOne({ _id: record._id }, { $set: { status: "FAILED", error: String(e?.message || e) } });
            throw e;
        }
    },
};
