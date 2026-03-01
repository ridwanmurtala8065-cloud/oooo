"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CryptoService = void 0;
const crypto_1 = __importDefault(require("crypto"));
const MASTER = process.env.WALLET_MASTER_KEY || process.env.MASTER_KEY || "";
const deriveKey = () => {
    if (!MASTER)
        throw new Error("WALLET_MASTER_KEY not set");
    // 32-byte key
    return crypto_1.default.scryptSync(MASTER, "coin-hunter-wallets", 32);
};
exports.CryptoService = {
    encrypt: (plaintext) => {
        const key = deriveKey();
        const iv = crypto_1.default.randomBytes(12);
        const cipher = crypto_1.default.createCipheriv("aes-256-gcm", key, iv);
        const enc = Buffer.concat([cipher.update(Buffer.from(plaintext, "utf-8")), cipher.final()]);
        const tag = cipher.getAuthTag();
        return `${iv.toString("base64")}.${tag.toString("base64")}.${enc.toString("base64")}`;
    },
    decrypt: (blob) => {
        const key = deriveKey();
        const [ivB64, tagB64, dataB64] = blob.split(".");
        if (!ivB64 || !tagB64 || !dataB64)
            throw new Error("Invalid encrypted blob");
        const iv = Buffer.from(ivB64, "base64");
        const tag = Buffer.from(tagB64, "base64");
        const data = Buffer.from(dataB64, "base64");
        const decipher = crypto_1.default.createDecipheriv("aes-256-gcm", key, iv);
        decipher.setAuthTag(tag);
        const dec = Buffer.concat([decipher.update(data), decipher.final()]);
        return dec.toString("utf-8");
    },
};
