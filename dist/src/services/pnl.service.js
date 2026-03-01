"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.PNLService = void 0;
const position_service_1 = require("./position.service");
const utils_1 = require("../utils");
const redis_service_1 = require("./redis.service");
const config_1 = require("../config");
class PNLService {
    constructor(_wallet_address, _mint, 
    // _username: string,
    _quote) {
        this.wallet_address = _wallet_address;
        this.mint = _mint;
        // this.username = _username;
        this.quote = _quote;
    }
    // if wallet has SPL balance but there is no any record in position database
    // In this case, we need to synchorize
    // This happens only in case of relaunch
    async initialize() {
        const myposition = await position_service_1.PositionService.findLastOne({
            mint: this.mint,
            wallet_address: this.wallet_address
        });
        if (!this.quote)
            return;
        if (!myposition) {
            const { inAmount, outAmount } = this.quote;
            const ts = Date.now();
            await position_service_1.PositionService.create({
                // username: this.username,
                // chat_id: this.chat_id,
                mint: this.mint,
                wallet_address: this.wallet_address,
                volume: 0,
                sol_amount: outAmount,
                amount: inAmount,
                received_sol_amount: 0,
                creation_time: ts
            });
        }
        else if ((myposition.sol_amount <= 0 && myposition.amount <= 0)) {
            const waitForBundle = await (0, redis_service_1.waitFlagForBundleVerify)(this.wallet_address);
            if (waitForBundle)
                return;
            const { inAmount, outAmount } = this.quote;
            const filter = {
                wallet_address: this.wallet_address,
                mint: this.mint,
            };
            const data = {
                $set: {
                    sol_amount: outAmount,
                    amount: inAmount
                }
            };
            await position_service_1.PositionService.findAndUpdateOne(filter, data);
        }
        return;
    }
    async getPNLInfo() {
        const position = await position_service_1.PositionService.findLastOne({
            wallet_address: this.wallet_address,
            mint: this.mint,
        });
        if (!position)
            return null;
        if (!this.quote)
            return;
        const { sol_amount, received_sol_amount } = position;
        const { outAmount } = this.quote;
        const profitInSOL = outAmount + received_sol_amount - sol_amount;
        const percent = profitInSOL * 100 / sol_amount;
        return { profitInSOL, percent };
    }
    async getPNLText() {
        try {
            const position = await position_service_1.PositionService.findLastOne({ wallet_address: this.wallet_address, mint: this.mint });
            if (!position)
                return null;
            // get current token SOL price (best-effort)
            const solPrice = await (async () => {
                try {
                    const tokenPrice = await (await Promise.resolve().then(() => __importStar(require('./../services/token.metadata')))).TokenService.getSPLPrice(this.mint);
                    return tokenPrice;
                }
                catch (e) {
                    return null;
                }
            })();
            const pnlInfo = await this.getPNLInfo();
            if (!pnlInfo)
                return null;
            const { profitInSOL, percent } = pnlInfo;
            const profitUsd = solPrice ? (profitInSOL * solPrice) : null;
            const sign = profitInSOL >= 0 ? '+' : '';
            const usdPart = profitUsd !== null ? ` | $${profitUsd.toFixed(2)}` : '';
            return `PNL: ${sign}${percent.toFixed(2)}% [${sign}${profitInSOL.toFixed(4)} SOL${usdPart}]`;
        }
        catch (e) {
            return null;
        }
    }
    async getPNLCard(pnlData) {
        const url = config_1.PNL_IMG_GENERATOR_API + '/create';
        const res = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(pnlData)
        });
        if (res) {
            const data = await res.json();
            if (res.status === 200) {
                // console.log(data.pplUrl)
                const urls = data.pplUrl.split('/');
                return { pnlCard: urls[urls.length - 1].replace('.png', 'png'), pnlUrl: data.pplUrl };
            }
        }
        return null;
    }
    async getBoughtAmount() {
        const position = await position_service_1.PositionService.findLastOne({
            wallet_address: this.wallet_address,
            mint: this.mint,
        });
        if (!position)
            return null;
        return position.sol_amount;
    }
    /**
     * inAmount: SOL amount spent
     * outAmount: mint amount received
     */
    async afterBuy(inAmount, outAmount) {
        const filter = {
            wallet_address: this.wallet_address,
            mint: this.mint,
        };
        const res = await position_service_1.PositionService.findLastOne(filter);
        if (!res) {
            const ts = Date.now();
            return await position_service_1.PositionService.create({
                wallet_address: this.wallet_address,
                mint: this.mint,
                volume: 0,
                sol_amount: inAmount,
                amount: outAmount,
                received_sol_amount: 0.0,
                creation_time: ts
            });
        }
        const data = {
            $inc: {
                sol_amount: inAmount,
                amount: outAmount
            }
        };
        return await position_service_1.PositionService.findAndUpdateOne(filter, data);
    }
    /**
     * Update position after sell
     * @param outAmount received SOL amount
     * @param sellPercent sell percent
     * @returns
     */
    async afterSell(outAmount, sellPercent) {
        const filter = {
            wallet_address: this.wallet_address,
            mint: this.mint,
        };
        if ((0, utils_1.isEqual)(sellPercent, 100)) {
            const position = await position_service_1.PositionService.findLastOne(filter);
            if (!position)
                return;
            const { sol_amount, received_sol_amount } = position;
            console.log("OutProfit", outAmount);
            const profit = outAmount + received_sol_amount - sol_amount;
            const data = {
                $inc: {
                    volume: profit,
                },
                $set: {
                    sol_amount: 0.0,
                    received_sol_amount: 0.0,
                    amount: 0.0,
                }
            };
            return await position_service_1.PositionService.findAndUpdateOne(filter, data);
        }
        else {
            const data = {
                $inc: {
                    received_sol_amount: outAmount,
                }
            };
            return await position_service_1.PositionService.findAndUpdateOne(filter, data);
        }
    }
}
exports.PNLService = PNLService;
