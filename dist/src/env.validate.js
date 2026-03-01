"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateEnv = void 0;
const required = (k) => {
    const v = process.env[k];
    if (!v)
        throw new Error(`Missing required env: ${k}`);
    return v;
};
const validateEnv = () => {
    const mongoUrl = process.env.MONGODB_URL;
    if (!mongoUrl) {
        console.warn("Missing MONGODB_URL");
    }
    else if (!mongoUrl.includes('mongodb')) {
        console.warn(`Invalid MONGODB_URL format: ${mongoUrl}`);
    }
    if (!process.env.TELEGRAM_BOT_API_TOKEN) {
        console.warn("Missing TELEGRAM_BOT_API_TOKEN");
    }
    if (!process.env.WALLET_MASTER_KEY) {
        console.warn("Missing WALLET_MASTER_KEY");
    }
    console.log('✓ Environment check completed');
};
exports.validateEnv = validateEnv;
