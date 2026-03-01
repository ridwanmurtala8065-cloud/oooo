"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WithdrawSolService = void 0;
const web3_js_1 = require("@solana/web3.js");
const bs58_1 = __importDefault(require("bs58"));
const wallet_service_1 = require("./wallet.service");
const token_metadata_1 = require("./token.metadata");
exports.WithdrawSolService = {
    async send(username, toAddress, amountSol) {
        if (amountSol <= 0)
            throw new Error("Amount must be > 0");
        const connection = token_metadata_1.TokenService.getConnection();
        const priv = await wallet_service_1.WalletService.getActivePrivateKey(username);
        const from = web3_js_1.Keypair.fromSecretKey(bs58_1.default.decode(priv));
        const to = new web3_js_1.PublicKey(toAddress);
        const balance = await token_metadata_1.TokenService.getSOLBalance(from.publicKey.toString(), true);
        if (balance < amountSol)
            throw new Error("Insufficient SOL balance");
        const lamports = Math.floor(amountSol * 1000000000);
        const tx = new web3_js_1.Transaction().add(web3_js_1.SystemProgram.transfer({ fromPubkey: from.publicKey, toPubkey: to, lamports }));
        const sig = await connection.sendTransaction(tx, [from], { skipPreflight: false });
        await connection.confirmTransaction(sig, "confirmed");
        return sig;
    },
};
