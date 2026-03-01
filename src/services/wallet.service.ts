import { Keypair } from "@solana/web3.js";
import bs58 from "bs58";
import { CryptoService } from "./crypto.service";
import { UserService } from "./user.service";

export type WalletRecord = {
  id: string;
  name: string;
  address: string;
  enc_private_key: string; // encrypted base58 secret key
  created_at: number;
};

const short = (a: string) => (a ? `${a.slice(0, 4)}...${a.slice(-4)}` : "");

const makeId = () => `${Date.now()}_${Math.random().toString(16).slice(2)}`;

export const WalletService = {
  async ensureMigrated(username: string) {
    const u: any = await UserService.findOne({ username });
    if (!u) throw new Error("User not found");

    const wallets: WalletRecord[] = Array.isArray(u.wallets) ? u.wallets : [];
    if (wallets.length > 0 && u.active_wallet_id) return;

    // Migrate legacy private_key/wallet_address into wallets[0]
    if (u.private_key && u.wallet_address) {
      const rec: WalletRecord = {
        id: makeId(),
        name: "Main",
        address: u.wallet_address,
        enc_private_key: CryptoService.encrypt(String(u.private_key)),
        created_at: Date.now(),
      };

      await UserService.findAndUpdateOne(
        { username },
        { $set: { wallets: [rec], active_wallet_id: rec.id, private_key: "", wallet_address: u.wallet_address } }
      );
      return;
    }

    // If user has no key at all, create one
    const kp = Keypair.generate();
    const priv = bs58.encode(kp.secretKey);
    const addr = kp.publicKey.toString();
    const rec: WalletRecord = {
      id: makeId(),
      name: "Main",
      address: addr,
      enc_private_key: CryptoService.encrypt(priv),
      created_at: Date.now(),
    };
    await UserService.findAndUpdateOne(
      { username },
      { $set: { wallets: [rec], active_wallet_id: rec.id, wallet_address: addr, private_key: "" } }
    );
  },

  async getWallets(username: string): Promise<{ wallets: WalletRecord[]; activeId: string }> {
    await this.ensureMigrated(username);
    const u: any = await UserService.findOne({ username });
    return { wallets: (u.wallets || []) as WalletRecord[], activeId: String(u.active_wallet_id || "") };
  },

  async getActiveWallet(username: string): Promise<WalletRecord> {
    await this.ensureMigrated(username);
    const u: any = await UserService.findOne({ username });
    const wallets: WalletRecord[] = (u.wallets || []) as WalletRecord[];
    const active = wallets.find((w) => w.id === u.active_wallet_id) || wallets[0];
    if (!active) throw new Error("No wallet found");
    return active;
  },

  async getActivePrivateKey(username: string): Promise<string> {
    const w = await this.getActiveWallet(username);
    return CryptoService.decrypt(w.enc_private_key);
  },

  async createWallet(username: string, name = "Wallet") {
    await this.ensureMigrated(username);
    const kp = Keypair.generate();
    const priv = bs58.encode(kp.secretKey);
    const addr = kp.publicKey.toString();

    const rec: WalletRecord = {
      id: makeId(),
      name: `${name} ${short(addr)}`,
      address: addr,
      enc_private_key: CryptoService.encrypt(priv),
      created_at: Date.now(),
    };

    const { wallets } = await this.getWallets(username);
    const next = [...wallets, rec];

    await UserService.findAndUpdateOne(
      { username },
      { $set: { wallets: next, active_wallet_id: rec.id, wallet_address: addr, private_key: priv } }
    );

    return rec;
  },

  async switchWallet(username: string, walletId: string) {
    await this.ensureMigrated(username);
    const { wallets } = await this.getWallets(username);
    const found = wallets.find((w) => w.id === walletId);
    if (!found) throw new Error("Wallet not found");

    const priv = CryptoService.decrypt(found.enc_private_key);

    await UserService.findAndUpdateOne(
      { username },
      { $set: { active_wallet_id: found.id, wallet_address: found.address, private_key: priv } }
    );

    return found;
  },

  async deleteWallet(username: string, walletId: string) {
    await this.ensureMigrated(username);
    const u: any = await UserService.findOne({ username });
    const wallets: WalletRecord[] = (u.wallets || []) as WalletRecord[];
    if (wallets.length <= 1) throw new Error("Cannot delete last wallet");

    const next = wallets.filter((w) => w.id !== walletId);
    const nextActive = u.active_wallet_id === walletId ? next[0] : next.find((w) => w.id === u.active_wallet_id) || next[0];

    const priv = CryptoService.decrypt(nextActive.enc_private_key);

    await UserService.findAndUpdateOne(
      { username },
      { $set: { wallets: next, active_wallet_id: nextActive.id, wallet_address: nextActive.address, private_key: priv } }
    );
  },

  async exportPrivateKey(username: string, walletId?: string) {
    await this.ensureMigrated(username);
    const u: any = await UserService.findOne({ username });
    const wallets: WalletRecord[] = (u.wallets || []) as WalletRecord[];
    const target = walletId ? wallets.find((w) => w.id === walletId) : wallets.find((w) => w.id === u.active_wallet_id) || wallets[0];
    if (!target) throw new Error("Wallet not found");
    return CryptoService.decrypt(target.enc_private_key);
  },
};