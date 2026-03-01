"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.JitoBundleService = exports.tipAccounts = exports.JitoTipAmount = exports.endpoints = void 0;
const bs58_1 = __importDefault(require("bs58"));
const axios_1 = __importDefault(require("axios"));
const wait_1 = require("../utils/wait");
const config_1 = require("../config");
// Region => Endpoint
exports.endpoints = {
    ams: "https://amsterdam.mainnet.block-engine.jito.wtf",
    // "default": "https://mainnet.block-engine.jito.wtf",
    ger: "https://frankfurt.mainnet.block-engine.jito.wtf",
    ny: "https://ny.mainnet.block-engine.jito.wtf",
    tokyo: "https://tokyo.mainnet.block-engine.jito.wtf",
};
const regions = ["ams", "ger", "ny", "tokyo"]; // "default",
let idx = 0;
exports.JitoTipAmount = 750000;
exports.tipAccounts = [
    "96gYZGLnJYVFmbjzopPSU6QiEV5fGqZNyN9nmNhvrZU5",
    "HFqU5x63VTqvQss8hp11i4wVV8bD44PvwucfZ2bU7gRe",
    "Cw8CFyM9FkoMi7K7Crf6HNQqf4uEMzpKw6QNghXLvLkY",
    "ADaUMid9yfUytqMBgopwjb2DTLSokTSzL1zt6iGPaS49",
    "DfXygSm4jCyNCybVYYK6DwvWqjKee8pbDmJGcLWNDXjh",
    "ADuUkR4vqLUMWXxW9gh6D6L8pMSawimctcNZ5pGwDcEt",
    "DttWaMuVvTiduZRnguLF7jNxTgiMBZ1hyAumKUiL2KRL",
    "3AVi9Tg9Uo68tJfuvoKvqKNWKkC5wPdSSdeBnizKZ6jT",
];
class JitoBundleService {
    // constructor(_region: Region) {
    constructor() {
        idx = (idx + 1) % regions.length;
        const _region = regions[idx];
        this.endpoint = exports.endpoints[_region];
        console.log("JitoRegion", _region);
    }
    updateRegion() {
        idx = (idx + 1) % regions.length;
        const _region = regions[idx];
        this.endpoint = exports.endpoints[_region];
        // console.log("JitoRegion", _region);
    }
    async sendBundle(serializedTransaction) {
        const encodedTx = bs58_1.default.encode(serializedTransaction);
        const jitoURL = `${this.endpoint}/api/v1/bundles`;
        const payload = {
            jsonrpc: "2.0",
            id: 1,
            method: "sendBundle",
            params: [[encodedTx]],
        };
        try {
            const response = await axios_1.default.post(jitoURL, payload, {
                headers: {
                    "Content-Type": "application/json",
                    "x-jito-auth": config_1.JITO_UUID
                },
            });
            return response.data.result;
        }
        catch (error) {
            console.error("cannot send!:", error);
            return null;
        }
    }
    async sendTransaction(serializedTransaction) {
        const encodedTx = bs58_1.default.encode(serializedTransaction);
        const jitoURL = `${this.endpoint}/api/v1/transactions`; // ?uuid=${JITO_UUID}
        // const jitoURL = `${this.endpoint}/api/v1/bundles?uuid=${JITO_UUID}`
        const payload = {
            jsonrpc: "2.0",
            id: 1,
            method: "sendTransaction",
            params: [encodedTx],
        };
        try {
            const response = await axios_1.default.post(jitoURL, payload, {
                headers: { "Content-Type": "application/json" },
            });
            return response.data.result;
        }
        catch (error) {
            // console.error("Error:", error);
            throw new Error("cannot send!");
        }
    }
    async getBundleStatus(bundleId) {
        const payload = {
            jsonrpc: "2.0",
            id: 1,
            method: "getBundleStatuses",
            params: [[bundleId]],
        };
        let retries = 0;
        while (retries < config_1.MAX_CHECK_JITO) {
            retries++;
            try {
                this.updateRegion();
                const jitoURL = `${this.endpoint}/api/v1/bundles`;
                // console.log("retries", jitoURL);
                const response = await axios_1.default.post(jitoURL, payload, {
                    headers: {
                        "Content-Type": "application/json",
                        "x-jito-auth": config_1.JITO_UUID
                    },
                    timeout: 2000,
                });
                if (!response || response.data.result.value.length <= 0) {
                    await (0, wait_1.wait)(100); // Polling every 100ms for faster execution feedback
                    continue;
                }
                const bundleResult = response.data.result.value[0];
                if (bundleResult.confirmation_status === "confirmed" ||
                    bundleResult.confirmation_status === "finalized") {
                    retries = 0;
                    console.log("JitoTransaction confirmed!!!");
                    break;
                }
            }
            catch (error) {
                console.error("GetBundleStatus Failed");
            }
        }
        if (retries === 0)
            return true;
        return false;
    }
}
exports.JitoBundleService = JitoBundleService;
