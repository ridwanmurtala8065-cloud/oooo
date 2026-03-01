// Withdraw Rewards Engine
// Pays out referral+cashback SOL from the platform fee wallet (reserve) private key.
// IMPORTANT: Set RESERVE_PRIVATE_KEY in env (JSON array or base58) and ensure RESERVE_WALLET matches.

import { Keypair, Connection, PublicKey, SystemProgram, Transaction } from "@solana/web3.js";
import bs58 from "bs58";
import RewardsWithdrawalModel from "../models/rewards.withdrawal.model";
import { UserService } from "./user.service";
import { TokenService } from "./token.metadata";

const parseReserveKeypair = (): Keypair => {
  const raw = process.env.RESERVE_PRIVATE_KEY || "";
  if (!raw) throw new Error("RESERVE_PRIVATE_KEY not set");

  // Accept JSON array format: [1,2,3,...]
  if (raw.trim().startsWith("[")) {
    const arr = JSON.parse(raw);
    return Keypair.fromSecretKey(Uint8Array.from(arr));
  }

  // Accept base58 secret key
  return Keypair.fromSecretKey(bs58.decode(raw.trim()));
};

export const RewardsWithdrawService = {
  async withdrawAllToUserWallet(username: string, toAddress?: string) {
    const user = await UserService.findOne({ username });
    if (!user) throw new Error("User not found");

    const referral = Number(user.referral_earnings_sol || 0);
    const cashback = Number(user.cashback_earnings_sol || 0);
    const total = referral + cashback;

    if (total <= 0) throw new Error("No rewards available");

    const dest = new PublicKey(toAddress || user.wallet_address);

    const reserve = parseReserveKeypair();
    const reservePub = reserve.publicKey;

    // Optional safety check: reserve wallet matches env RESERVE_WALLET if set
    if (process.env.RESERVE_WALLET) {
      const expected = new PublicKey(process.env.RESERVE_WALLET);
      if (!expected.equals(reservePub)) {
        throw new Error("RESERVE_PRIVATE_KEY does not match RESERVE_WALLET");
      }
    }

    const connection: Connection = TokenService.getConnection();

    const lamports = Math.floor(total * 1_000_000_000);

    const record = await RewardsWithdrawalModel.create({
      username,
      wallet_address: String(toAddress || user.wallet_address),
      amount_sol: total,
      status: "PENDING",
    });

    try {
      const tx = new Transaction().add(
        SystemProgram.transfer({
          fromPubkey: reservePub,
          toPubkey: dest,
          lamports,
        })
      );

      const sig = await connection.sendTransaction(tx, [reserve], { skipPreflight: false });
      // confirm
      await connection.confirmTransaction(sig, "confirmed");

      // Update balances atomically: set to 0 after success
      await UserService.findAndUpdateOne(
        { username, retired: false },
        { $set: { referral_earnings_sol: 0, cashback_earnings_sol: 0 } }
      );

      await RewardsWithdrawalModel.updateOne(
        { _id: record._id },
        { $set: { status: "SUCCESS", signature: sig } }
      );

      return { signature: sig, amountSol: total };
    } catch (e: any) {
      await RewardsWithdrawalModel.updateOne(
        { _id: record._id },
        { $set: { status: "FAILED", error: String(e?.message || e) } }
      );
      throw e;
    }
  },
};