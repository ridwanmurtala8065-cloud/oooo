"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WalletService = void 0;
const web3_js_1 = require("@solana/web3.js");
const bs58_1 = __importDefault(require("bs58"));
const crypto_service_1 = require("./crypto.service");
const user_service_1 = require("./user.service");
const short = (a) => (a ? `${a.slice(0, 4)}...${a.slice(-4)}` : "");
const makeId = () => `${Date.now()}_${Math.random().toString(16).slice(2)}`;
exports.WalletService = {
    async ensureMigrated(username) {
        const u = await user_service_1.UserService.findOne({ username });
        if (!u)
            throw new Error("User not found");
        const wallets = Array.isArray(u.wallets) ? u.wallets : [];
        if (wallets.length > 0 && u.active_wallet_id)
            return;
        // Migrate legacy private_key/wallet_address into wallets[0]
        if (u.private_key && u.wallet_address) {
            const rec = {
                id: makeId(),
                name: "Main",
                address: u.wallet_address,
                enc_private_key: crypto_service_1.CryptoService.encrypt(String(u.private_key)),
                created_at: Date.now(),
            };
            await user_service_1.UserService.findAndUpdateOne({ username }, { $set: { wallets: [rec], active_wallet_id: rec.id, private_key: "", wallet_address: u.wallet_address } });
            return;
        }
        // If user has no key at all, create one
        const kp = web3_js_1.Keypair.generate();
        const priv = bs58_1.default.encode(kp.secretKey);
        const addr = kp.publicKey.toString();
        const rec = {
            id: makeId(),
            name: "Main",
            address: addr,
            enc_private_key: crypto_service_1.CryptoService.encrypt(priv),
            created_at: Date.now(),
        };
        await user_service_1.UserService.findAndUpdateOne({ username }, { $set: { wallets: [rec], active_wallet_id: rec.id, wallet_address: addr, private_key: "" } });
    },
    async getWallets(username) {
        await this.ensureMigrated(username);
        const u = await user_service_1.UserService.findOne({ username });
        return { wallets: (u.wallets || []), activeId: String(u.active_wallet_id || "") };
    },
    async getActiveWallet(username) {
        await this.ensureMigrated(username);
        const u = await user_service_1.UserService.findOne({ username });
        const wallets = (u.wallets || []);
        const active = wallets.find((w) => w.id === u.active_wallet_id) || wallets[0];
        if (!active)
            throw new Error("No wallet found");
        return active;
    },
    async getActivePrivateKey(username) {
        const w = await this.getActiveWallet(username);
        return crypto_service_1.CryptoService.decrypt(w.enc_private_key);
    },
    async createWallet(username, name = "Wallet") {
        await this.ensureMigrated(username);
        const kp = web3_js_1.Keypair.generate();
        const priv = bs58_1.default.encode(kp.secretKey);
        const addr = kp.publicKey.toString();
        const rec = {
            id: makeId(),
            name: `${name} ${short(addr)}`,
            address: addr,
            enc_private_key: crypto_service_1.CryptoService.encrypt(priv),
            created_at: Date.now(),
        };
        const { wallets } = await this.getWallets(username);
        const next = [...wallets, rec];
        await user_service_1.UserService.findAndUpdateOne({ username }, { $set: { wallets: next, active_wallet_id: rec.id, wallet_address: addr, private_key: priv } });
        return rec;
    },
    async switchWallet(username, walletId) {
        await this.ensureMigrated(username);
        const { wallets } = await this.getWallets(username);
        const found = wallets.find((w) => w.id === walletId);
        if (!found)
            throw new Error("Wallet not found");
        const priv = crypto_service_1.CryptoService.decrypt(found.enc_private_key);
        await user_service_1.UserService.findAndUpdateOne({ username }, { $set: { active_wallet_id: found.id, wallet_address: found.address, private_key: priv } });
        return found;
    },
    async deleteWallet(username, walletId) {
        await this.ensureMigrated(username);
        const u = await user_service_1.UserService.findOne({ username });
        const wallets = (u.wallets || []);
        if (wallets.length <= 1)
            throw new Error("Cannot delete last wallet");
        const next = wallets.filter((w) => w.id !== walletId);
        const nextActive = u.active_wallet_id === walletId ? next[0] : next.find((w) => w.id === u.active_wallet_id) || next[0];
        const priv = crypto_service_1.CryptoService.decrypt(nextActive.enc_private_key);
        await user_service_1.UserService.findAndUpdateOne({ username }, { $set: { wallets: next, active_wallet_id: nextActive.id, wallet_address: nextActive.address, private_key: priv } });
    },
    async exportPrivateKey(username, walletId) {
        await this.ensureMigrated(username);
        const u = await user_service_1.UserService.findOne({ username });
        const wallets = (u.wallets || []);
        const target = walletId ? wallets.find((w) => w.id === walletId) : wallets.find((w) => w.id === u.active_wallet_id) || wallets[0];
        if (!target)
            throw new Error("Wallet not found");
        return crypto_service_1.CryptoService.decrypt(target.enc_private_key);
    },
};
