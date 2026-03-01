import { Connection, Keypair, PublicKey, SystemProgram, Transaction } from "@solana/web3.js";
import bs58 from "bs58";
import { WalletService } from "./wallet.service";
import { TokenService } from "./token.metadata";

export const WithdrawSolService = {
  async send(username: string, toAddress: string, amountSol: number) {
    if (amountSol <= 0) throw new Error("Amount must be > 0");
    const connection: Connection = TokenService.getConnection();

    const priv = await WalletService.getActivePrivateKey(username);
    const from = Keypair.fromSecretKey(bs58.decode(priv));
    const to = new PublicKey(toAddress);

    const balance = await TokenService.getSOLBalance(from.publicKey.toString(), true);
    if (balance < amountSol) throw new Error("Insufficient SOL balance");

    const lamports = Math.floor(amountSol * 1_000_000_000);
    const tx = new Transaction().add(SystemProgram.transfer({ fromPubkey: from.publicKey, toPubkey: to, lamports }));
    const sig = await connection.sendTransaction(tx, [from], { skipPreflight: false });
    await connection.confirmTransaction(sig, "confirmed");
    return sig;
  },
};