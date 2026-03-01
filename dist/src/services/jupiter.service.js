"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.jupiterService = exports.JupiterService = void 0;
const fee_tier_service_1 = require("./fee.tier.service");
const trade_recorder_1 = require("./trade.recorder");
const token_metadata_1 = require("./token.metadata");
const spl_token_1 = require("@solana/spl-token");
const web3_js_1 = require("@solana/web3.js");
const api_1 = require("@jup-ag/api");
const bs58_1 = __importDefault(require("bs58"));
// import { ReferralProvider } from "@jup-ag/referral-sdk";
const config_1 = require("../config");
// import { transactionSenderAndConfirmationWaiter } from "../utils/jupiter.transaction.sender";
const get_signature_1 = require("../utils/get.signature");
// import { GasFeeEnum, UserTradeSettingService } from "./user.trade.setting.service";
// import redisClient, { ITradeGasSetting } from "./redis";
const v0_transaction_1 = require("../utils/v0.transaction");
const jito_bundle_1 = require("./jito.bundle");
const fee_service_1 = require("./fee.service");
const utils_1 = require("../utils");
const redis_1 = __importDefault(require("./redis"));
const user_trade_setting_service_1 = require("./user.trade.setting.service");
// const provider = new ReferralProvider(connection);
const JUPITER_BASE_PATH = process.env.JUPITER_BASE_PATH || "https://quote-api.jup.ag/v6";
let jupiterTradeableTokens = [];
// Fallback endpoint for when v6 fails or has no routes
const JUPITER_LITE_ENDPOINT = "https://lite-api.jup.ag/swap/v1/quote";
class JupiterService {
    instructionDataToTransactionInstruction(instruction) {
        if (instruction === null || instruction === undefined)
            return null;
        return new web3_js_1.TransactionInstruction({
            programId: new web3_js_1.PublicKey(instruction.programId),
            keys: instruction.accounts.map((key) => ({
                pubkey: new web3_js_1.PublicKey(key.pubkey),
                isSigner: key.isSigner,
                isWritable: key.isWritable,
            })),
            data: Buffer.from(instruction.data, "base64"),
        });
    }
    ;
    async getAdressLookupTableAccounts(keys, connection) {
        const addressLookupTableAccountInfos = await connection.getMultipleAccountsInfo(keys.map((key) => new web3_js_1.PublicKey(key)));
        return addressLookupTableAccountInfos.reduce((acc, accountInfo, index) => {
            const addressLookupTableAddress = keys[index];
            if (accountInfo) {
                const addressLookupTableAccount = new web3_js_1.AddressLookupTableAccount({
                    key: new web3_js_1.PublicKey(addressLookupTableAddress),
                    state: web3_js_1.AddressLookupTableAccount.deserialize(accountInfo.data),
                });
                acc.push(addressLookupTableAccount);
            }
            return acc;
        }, new Array());
    }
    ;
    // Fallback method: Fetch quote from Jupiter Lite API
    async getQuoteLite(inputMint, outputMint, amount, slippageBps) {
        try {
            const params = new URLSearchParams({
                inputMint,
                outputMint,
                amount: String(amount),
                slippageBps: String(slippageBps),
                onlyDirectRoutes: "false",
            });
            const url = `${JUPITER_LITE_ENDPOINT}?${params.toString()}`;
            console.log(`[JUP_LITE] Calling: ${url}`);
            const response = await fetch(url);
            if (!response.ok) {
                console.error(`[JUP_LITE] HTTP ${response.status}`);
                return null;
            }
            const data = await response.json();
            console.log(`[JUP_LITE] Success, routes: ${data.routePlan?.length || 0}`);
            return data;
        }
        catch (e) {
            console.error(`[JUP_LITE] Error:`, e instanceof Error ? e.message : e);
            return null;
        }
    }
    // Normalize Lite response to v6 QuoteRes shape
    normalizeLiteQuote(liteQuote, inputMint, outputMint, inDecimal, outDecimal) {
        try {
            const routeCount = liteQuote.routePlan?.length || 0;
            console.log(`[JUP] Lite returned ${routeCount} routes, backend=lite`);
            if (!liteQuote.inAmount || !liteQuote.outAmount) {
                console.error("[JUP] Lite missing amounts");
                return {
                    inputMint,
                    outputMint,
                    inAmount: 0,
                    outAmount: 0,
                    priceImpactPct: 0,
                    error: "Lite response malformed",
                };
            }
            const inAmountNum = (0, utils_1.fromWeiToValue)(liteQuote.inAmount, inDecimal);
            const outAmountNum = (0, utils_1.fromWeiToValue)(liteQuote.outAmount, outDecimal);
            return {
                inputMint,
                outputMint,
                inAmount: inAmountNum,
                outAmount: outAmountNum,
                priceImpactPct: Number(liteQuote.priceImpactPct || 0),
            };
        }
        catch (e) {
            console.error("[JUP] Lite normalization error", e);
            return {
                inputMint,
                outputMint,
                inAmount: 0,
                outAmount: 0,
                priceImpactPct: 0,
                error: "Lite normalization failed",
            };
        }
    }
    async checkTradableOnJupiter(mint) {
        if (jupiterTradeableTokens.includes(mint))
            return true;
        const key = `jugtradable_${mint}`;
        const res = await redis_1.default.get(key);
        if (res) {
            return JSON.parse(res);
        }
        const config = {
            basePath: JUPITER_BASE_PATH
        };
        if (process.env.JUPITER_API_KEY) {
            config.apiKey = process.env.JUPITER_API_KEY;
        }
        const jupiterQuoteApi = (0, api_1.createJupiterApiClient)(config);
        // tokensGet is not available in all versions of the SDK, using alternative or removing if not needed for the flow
        // const tokens = await jupiterQuoteApi.tokensGet();
        const tradeable = true; // Default to true if we can't fetch the list, quoteGet will fail anyway if not tradable
        await redis_1.default.set(key, JSON.stringify(tradeable));
        await redis_1.default.expire(key, 30);
        return tradeable;
    }
    ;
    async swapToken(pk, inputMint, outputMint, decimal, _amount, _slippage, gasFee, isFeeBurn, username, isToken2022, trade_source) {
        try {
            let total_fee_in_sol = 0;
            let total_fee_in_token = 0;
            const is_buy = inputMint === spl_token_1.NATIVE_MINT.toString();
            // JitoFee
            const jitoFeeSetting = await user_trade_setting_service_1.UserTradeSettingService.getJitoFee(username);
            const jitoFeeValue = user_trade_setting_service_1.UserTradeSettingService.getJitoFeeValue(jitoFeeSetting);
            const jitoFeeValueWei = BigInt((jitoFeeValue * 10 ** 9).toFixed());
            let total_fee_percent = await fee_tier_service_1.FeeTierService.getUserFeePercent(username); // 1% / 0.9% / 0.85%
            let total_fee_percent_in_sol = total_fee_percent;
            let total_fee_percent_in_token = 0;
            if (isFeeBurn) {
                total_fee_percent_in_sol = 0.0075;
                total_fee_percent_in_token = total_fee_percent - total_fee_percent_in_sol;
            }
            // 0.5% => 50
            const slippageBps = _slippage * 100;
            const fee = _amount * (is_buy ? total_fee_percent_in_sol : total_fee_percent_in_token);
            // in_amount
            const amount = Number(((_amount - fee) * 10 ** decimal).toFixed(0));
            const wallet = web3_js_1.Keypair.fromSecretKey(bs58_1.default.decode(pk));
            const config = {
                basePath: JUPITER_BASE_PATH
            };
            if (process.env.JUPITER_API_KEY) {
                config.apiKey = process.env.JUPITER_API_KEY;
            }
            const jupiterQuoteApi = (0, api_1.createJupiterApiClient)(config);
            // const jupiterQuoteApi = createJupiterApiClient();
            const quotegetOpts = {
                inputMint,
                outputMint,
                amount,
                // slippageBps is in hundredths of a percent (e.g. 50 = 0.5%).
                // use moderate values (50–200) to tolerate multi‑hop routes for
                // new or low‑liquidity tokens.
                slippageBps,
                // By default we explicitly disable direct-only routing so that
                // Jupiter can chain multiple pools.  If true, the quote API will
                // refuse tokens that lack a direct pool which frequently occurs
                // with fresh mints or when liquidity is sparse.
                onlyDirectRoutes: false,
                asLegacyTransaction: false,
            };
            const quote = await jupiterQuoteApi.quoteGet(quotegetOpts);
            console.log("🚀 Quote ~", Date.now());
            if (!quote) {
                console.error("unable to quote");
                return;
            }
            if (is_buy) {
                total_fee_in_sol = Number((fee * 10 ** decimal).toFixed(0));
                total_fee_in_token = Number((Number(quote.outAmount) * total_fee_percent_in_token).toFixed(0));
            }
            else {
                total_fee_in_token = Number((fee * 10 ** decimal).toFixed(0));
                total_fee_in_sol = Number((Number(quote.outAmount) * total_fee_percent_in_sol).toFixed(0));
            }
            // Gas in SOL
            const GasFeeMulitplier = 10 ** 9;
            const gasfeeValue = gasFee * GasFeeMulitplier;
            // Get serialized transaction
            const swapReqOpts = {
                quoteResponse: quote,
                userPublicKey: wallet.publicKey.toString(),
                dynamicComputeUnitLimit: true,
                prioritizationFeeLamports: Number(gasfeeValue.toFixed(0)),
            };
            const swapInstructions = await jupiterQuoteApi.swapInstructionsPost({ swapRequest: swapReqOpts });
            console.log("🚀 Got Swap Result ~", Date.now());
            const { 
            // tokenLedgerInstruction, // If you are using `useTokenLedger = true`.
            computeBudgetInstructions, // The necessary instructions to setup the compute budget.
            setupInstructions, // Setup missing ATA for the users.
            swapInstruction, // The actual swap instruction.
            cleanupInstruction, // Unwrap the SOL if `wrapAndUnwrapSol = true`.
            addressLookupTableAddresses, // The lookup table addresses that you can use if you are using versioned transaction.
             } = swapInstructions;
            const instructions = [
                ...computeBudgetInstructions.map(this.instructionDataToTransactionInstruction),
                ...setupInstructions.map(this.instructionDataToTransactionInstruction),
                this.instructionDataToTransactionInstruction(swapInstruction),
                this.instructionDataToTransactionInstruction(cleanupInstruction),
            ].filter((ix) => ix !== null);
            // JitoTipOption
            if (jitoFeeValueWei > 0n) {
                instructions.push(web3_js_1.SystemProgram.transfer({
                    fromPubkey: wallet.publicKey,
                    toPubkey: new web3_js_1.PublicKey(jito_bundle_1.tipAccounts[0]),
                    lamports: jitoFeeValueWei
                }));
            }
            // Referral Fee, ReserverStaking Fee, Burn Token
            console.log("Before Fee: ", Date.now());
            const feeInstructions = await (new fee_service_1.FeeService()).getFeeInstructions(total_fee_in_sol, total_fee_in_token, username, pk, is_buy ? outputMint : inputMint, isToken2022);
            instructions.push(...feeInstructions);
            console.log("After Fee: ", Date.now());
            const addressLookupTableAccounts = await this.getAdressLookupTableAccounts(addressLookupTableAddresses, config_1.connection);
            const { blockhash, lastValidBlockHeight } = await config_1.connection.getLatestBlockhash();
            const messageV0 = new web3_js_1.TransactionMessage({
                payerKey: wallet.publicKey,
                recentBlockhash: blockhash,
                instructions,
            }).compileToV0Message(addressLookupTableAccounts);
            const transaction = new web3_js_1.VersionedTransaction(messageV0);
            transaction.sign([wallet]);
            // Sign the transaction
            const signature = (0, get_signature_1.getSignature)(transaction);
            // We first simulate whether the transaction would be successful
            const { value: simulatedTransactionResponse } = await config_1.connection.simulateTransaction(transaction, {
                replaceRecentBlockhash: true,
                commitment: "processed",
            });
            const { err, logs } = simulatedTransactionResponse;
            console.log("🚀 Simulate ~", Date.now());
            // if (!err) return;
            if (err) {
                // Simulation error, we can check the logs for more details
                // If you are getting an invalid account error, make sure that you have the input mint account to actually swap from.
                console.error("Simulation Error:");
                console.error({ err, logs });
                return;
            }
            const rawTransaction = transaction.serialize();
            let bundleId = null;
            if (jitoFeeValueWei > 0n) {
                const jitoBundleInstance = new jito_bundle_1.JitoBundleService();
                bundleId = await jitoBundleInstance.sendBundle(rawTransaction);
            }
            else {
                // Regular transaction send
                const signature = await config_1.connection.sendRawTransaction(rawTransaction, {
                    skipPreflight: true,
                    maxRetries: 5,
                });
                console.log("Regular Transaction Sent", signature);
            }
            // --- Trade record (DB) + stats aggregation (ROI/Volume accuracy) ---
            try {
                const solPriceUsd = Number(await token_metadata_1.TokenService.getSOLPrice());
                const tokenMint = is_buy ? outputMint : inputMint;
                // Best-effort token decimals + USD price
                let tokenDecimals = 9;
                let tokenPriceUsd = 0;
                try {
                    const ov = await token_metadata_1.TokenService.getTokenOverview(tokenMint);
                    tokenDecimals = Number(ov?.decimals || tokenDecimals);
                    tokenPriceUsd = Number(ov?.price || 0);
                }
                catch { }
                const outAmountRaw = Number(quote.outAmount || 0);
                const inAmountRaw = Number(quote.inAmount || 0);
                const solAmount = is_buy
                    ? Number(_amount) // SOL spent (user intended)
                    : outAmountRaw / 1000000000; // SOL received
                const splAmount = is_buy
                    ? outAmountRaw / Math.pow(10, tokenDecimals) // tokens received
                    : Number(_amount); // tokens sold (user amount)
                const tradeType = is_buy ? trade_recorder_1.TradeRecorder.TradeTypeEnum.BUY : trade_recorder_1.TradeRecorder.TradeTypeEnum.SELL;
                const trade = {
                    username,
                    mint: tokenMint,
                    wallet_address: wallet.publicKey.toString(),
                    signature,
                    trade_type: tradeType,
                    trade_source: trade_source || (is_buy ? "BUY" : "SELL"),
                    sol_amount: solAmount,
                    sol_price: solPriceUsd,
                    spl_amount: splAmount,
                    spl_price: tokenPriceUsd,
                    nonce: Date.now(),
                    creation_time: Date.now(),
                    retired: false,
                };
                const recordedTrade = await trade_recorder_1.TradeRecorder.record(trade);
                if (recordedTrade) {
                    // Master Rule: Call onTradeExecuted(trade)
                    // TradeRecorder.record already calls TradeUpdates.onTradeExecuted
                }
            }
            catch (e) {
                // ignore
            }
            return {
                quote,
                signature,
                total_fee_in_sol,
                total_fee_in_token,
                bundleId
            };
        }
        catch (e) {
            console.log("SwapToken Failed", e);
            return null;
        }
    }
    ;
    async getQuote(inputMint, outputMint, inputAmount, inDecimal, outDecimal, retryCount = 0, attemptedLite = false) {
        try {
            // in production check for offline mode override
            const isProduction = process.env.NODE_ENV === "production";
            const offlineMode = process.env.OFFLINE_MODE === "true";
            if (isProduction && !offlineMode && process.env.MOCK_OFFLINE === "true") {
                console.log("[JUP] Offline mode suppressed in production");
                return null;
            }
            // minimum of ~0.001 SOL to avoid tiny-amount rejection
            if (inputAmount < 0.000001)
                return null;
            // default to SOL if caller left mint blank
            if (!inputMint || inputMint.trim() === "") {
                inputMint = spl_token_1.NATIVE_MINT.toString();
            }
            const config = {
                basePath: JUPITER_BASE_PATH,
            };
            if (process.env.JUPITER_API_KEY) {
                config.apiKey = process.env.JUPITER_API_KEY;
            }
            const jupiterQuoteApi = (0, api_1.createJupiterApiClient)(config);
            let amount = Number((inputAmount * 10 ** inDecimal).toFixed(0));
            if (amount < 1000000)
                amount = 1000000; // enforce 0.001 SOL minimum
            let slippageBps = retryCount > 0 ? 200 : 100;
            let testAmount = amount;
            if (retryCount > 0) {
                testAmount = Math.max(amount, 10000000); // 0.01 SOL minimum on retry
            }
            const url = `${JUPITER_BASE_PATH}/quote?inputMint=${inputMint}&outputMint=${outputMint}&amount=${testAmount}&slippageBps=${slippageBps}&onlyDirectRoutes=false&asLegacyTransaction=false`;
            console.log(`[JUP] v6 attempt ${retryCount}: ${url}`);
            const quotegetOpts = {
                inputMint,
                outputMint,
                amount: testAmount,
                slippageBps,
                onlyDirectRoutes: false,
                asLegacyTransaction: false,
            };
            let quote;
            try {
                quote = await jupiterQuoteApi.quoteGet(quotegetOpts);
            }
            catch (fetchErr) {
                const errMsg = fetchErr instanceof Error ? fetchErr.message : String(fetchErr);
                console.warn(`[JUP] v6 network error: ${errMsg}`);
                if (!attemptedLite) {
                    console.log("[JUP] Attempting Lite fallback due to v6 network error...");
                    const liteQuote = await this.getQuoteLite(inputMint, outputMint, testAmount, slippageBps);
                    if (liteQuote) {
                        return this.normalizeLiteQuote(liteQuote, inputMint, outputMint, inDecimal, outDecimal);
                    }
                }
                return null;
            }
            if (!quote) {
                console.error("[JUP] v6 returned null");
                if (!attemptedLite && retryCount === 0) {
                    console.log("[JUP] Attempting Lite fallback due to null v6");
                    const liteQuote = await this.getQuoteLite(inputMint, outputMint, testAmount, 200);
                    if (liteQuote) {
                        return this.normalizeLiteQuote(liteQuote, inputMint, outputMint, inDecimal, outDecimal);
                    }
                }
                return null;
            }
            //@ts-ignore
            const routeCount = quote.routePlan?.length || 0;
            console.log(`[JUP] v6 ${routeCount} routes, backend=v6`);
            //@ts-ignore
            if (Array.isArray(quote.routePlan) && quote.routePlan.length === 0) {
                if (retryCount === 0) {
                    console.warn("[JUP] No v6 routes, retrying with slippageBps=200...");
                    return this.getQuote(inputMint, outputMint, inputAmount, inDecimal, outDecimal, 1, false);
                }
                if (!attemptedLite) {
                    console.log("[JUP] No v6 routes after retry, attempting Lite fallback...");
                    const liteQuote = await this.getQuoteLite(inputMint, outputMint, testAmount, slippageBps);
                    if (liteQuote) {
                        return this.normalizeLiteQuote(liteQuote, inputMint, outputMint, inDecimal, outDecimal);
                    }
                }
                console.error("[JUP] No routes on v6 or Lite");
                return {
                    inputMint,
                    outputMint,
                    inAmount: 0,
                    outAmount: 0,
                    priceImpactPct: 0,
                    error: "No liquidity routes on any backend",
                };
            }
            const { inAmount, outAmount, priceImpactPct } = quote;
            const inAmountNum = (0, utils_1.fromWeiToValue)(inAmount, inDecimal);
            const outAmountNum = (0, utils_1.fromWeiToValue)(outAmount, outDecimal);
            return {
                inputMint,
                outputMint,
                inAmount: inAmountNum,
                outAmount: outAmountNum,
                priceImpactPct: Number(priceImpactPct),
            };
        }
        catch (e) {
            console.error("[JUP] Quote error", e instanceof Error ? e.message : e);
            return null;
        }
    }
    ;
    // createReferralAccount: async () => {
    //   const referralAccountKeypair = Keypair.generate();
    //   const tx = await provider.initializeReferralAccount({
    //     payerPubKey: RESERVE_WALLET,
    //     partnerPubKey: RESERVE_WALLET,
    //     projectPubKey: JUPITER_PROJECT,
    //     referralAccountPubKey: referralAccountKeypair.publicKey,
    //   });
    //   const referralAccount = await connection.getAccountInfo(
    //     referralAccountKeypair.publicKey,
    //   );
    //   if (!referralAccount) {
    //     const txId = await sendAndConfirmTransaction(connection, tx, [
    //       reserveWallet,
    //       referralAccountKeypair,
    //     ]);
    //     console.log({
    //       txId,
    //       referralAccountPubKey: referralAccountKeypair.publicKey.toString(),
    //     });
    //   } else {
    //     console.log(
    //       `referralAccount ${referralAccountKeypair.publicKey.toString()} already exists`,
    //     );
    //   }
    // },
    // createReferralTokenAccount: async (mintstr: string) => {
    //   const mint = new PublicKey(mintstr);
    //   const key = `referral_${mintstr}`;
    //   const data = await redisClient.get(key);
    //   if (data) {
    //     return data;
    //   }
    //   const { tx, referralTokenAccountPubKey } =
    //     await provider.initializeReferralTokenAccount({
    //       payerPubKey: RESERVE_WALLET,
    //       referralAccountPubKey: new PublicKey(
    //         REFERRAL_ACCOUNT,
    //       ), // Referral Key. You can create this with createReferralAccount.ts.
    //       mint,
    //     });
    //   const referralTokenAccount = await connection.getAccountInfo(
    //     referralTokenAccountPubKey,
    //   );
    //   if (!referralTokenAccount) {
    //     const txId = await sendAndConfirmTransaction(connection, tx, [reserveWallet]);
    //     console.log({
    //       txId,
    //       referralTokenAccountPubKey: referralTokenAccountPubKey.toString(),
    //     });
    //     await redisClient.set(key, referralTokenAccountPubKey.toString());
    //   } else {
    //     console.log(
    //       `referralTokenAccount ${referralTokenAccountPubKey.toString()} for mint ${mint.toString()} already exists`,
    //     );
    //     await redisClient.set(key, referralTokenAccountPubKey.toString());
    //   }
    // },
    // claimAll: async () => {
    //   try {
    //     // This method will returns a list of transactions for all claims batched by 5 claims for each transaction.
    //     const tx = await provider.claim({
    //       payerPubKey: RESERVE_WALLET,
    //       referralAccountPubKey: new PublicKey(
    //         REFERRAL_ACCOUNT,
    //       ), // Referral Key. You can create this with createReferralAccount.ts.
    //       mint: NATIVE_MINT
    //     });
    //     // Send each claim transaction one by one.
    //     let retires = 0;
    //     do {
    //       try {
    //         // tx.sign([reserveWallet]);
    //         const { blockhash, lastValidBlockHeight } =
    //           await connection.getLatestBlockhash();
    //         const txid = await connection.sendTransaction(tx, [reserveWallet]);
    //         const { value } = await connection.confirmTransaction({
    //           signature: txid,
    //           blockhash,
    //           lastValidBlockHeight,
    //         });
    //         if (value.err) {
    //           retires++;
    //         } else {
    //           console.log(`ClaimAll: https://solscan.io/tx/${txid}`);
    //           retires = 10;
    //         }
    //       } catch (e) {
    //         retires++;
    //       }
    //     } while (retires < 5);
    //   } catch (e) {
    //     console.log("ClaimAll Failed", e);
    //   }
    // },
    async transferFeeSOL(fee, wallet) {
        if (fee <= 0)
            return;
        let retires = 0;
        do {
            try {
                const amount = Number((fee * 10 ** 9).toFixed(0));
                const txid = await (0, v0_transaction_1.sendTransactionV0)(config_1.connection, [
                    web3_js_1.ComputeBudgetProgram.setComputeUnitPrice({
                        microLamports: 5000,
                    }),
                    web3_js_1.ComputeBudgetProgram.setComputeUnitLimit({
                        units: 20000,
                    }),
                    web3_js_1.SystemProgram.transfer({
                        fromPubkey: wallet.publicKey,
                        toPubkey: config_1.RESERVE_WALLET,
                        lamports: amount,
                    })
                ], [wallet]);
                if (!txid) {
                    retires++;
                }
                else {
                    console.log("BuyFee:", `https://solscan.io/tx/${txid}`);
                    retires = 100;
                }
            }
            catch (e) {
                retires++;
                console.log(`Take BuyFee Failed ${retires}/5`);
            }
        } while (retires < 5);
    }
    ;
    async transferSOL(fundAmount, decimals, toPubkey, pk, lamports = 5000, units = 20000) {
        if (fundAmount <= 0)
            return;
        let retires = 0;
        const wallet = web3_js_1.Keypair.fromSecretKey(bs58_1.default.decode(pk));
        do {
            try {
                const amount = Number((fundAmount * 10 ** decimals).toFixed(0));
                const txid = await (0, v0_transaction_1.sendTransactionV0)(config_1.connection, [
                    web3_js_1.ComputeBudgetProgram.setComputeUnitPrice({
                        microLamports: lamports,
                    }),
                    web3_js_1.ComputeBudgetProgram.setComputeUnitLimit({
                        units: units,
                    }),
                    web3_js_1.SystemProgram.transfer({
                        fromPubkey: wallet.publicKey,
                        toPubkey: new web3_js_1.PublicKey(toPubkey),
                        lamports: amount,
                    })
                ], [wallet]);
                if (!txid) {
                    retires++;
                }
                else {
                    console.log("TransferSOL:", `https://solscan.io/tx/${txid}`);
                    retires = 100;
                    return txid;
                }
            }
            catch (e) {
                retires++;
                console.log(`Take Withdraw Failed ${retires}/5`);
            }
        } while (retires < 5);
        return null;
    }
    ;
    async transferSPL(mint, fundAmount, decimals, toPubkey, pk, isToken2022) {
        if (fundAmount <= 0)
            return null;
        const wallet = web3_js_1.Keypair.fromSecretKey(bs58_1.default.decode(pk));
        const sourceAta = (0, spl_token_1.getAssociatedTokenAddressSync)(new web3_js_1.PublicKey(mint), wallet.publicKey, true, isToken2022 ? spl_token_1.TOKEN_2022_PROGRAM_ID : spl_token_1.TOKEN_PROGRAM_ID, spl_token_1.ASSOCIATED_TOKEN_PROGRAM_ID);
        const destAta = (0, spl_token_1.getAssociatedTokenAddressSync)(new web3_js_1.PublicKey(mint), new web3_js_1.PublicKey(toPubkey), true, isToken2022 ? spl_token_1.TOKEN_2022_PROGRAM_ID : spl_token_1.TOKEN_PROGRAM_ID, spl_token_1.ASSOCIATED_TOKEN_PROGRAM_ID);
        const instructions = [];
        // This is the optimal logic, considering TX fee, client-side computation, RPC roundtrips and guaranteed idempotent.
        // Sadly we can't do this atomically.
        let account;
        try {
            account = await (0, spl_token_1.getAccount)(config_1.connection, destAta, config_1.COMMITMENT_LEVEL, isToken2022 ? spl_token_1.TOKEN_2022_PROGRAM_ID : spl_token_1.TOKEN_PROGRAM_ID);
        }
        catch (error) {
            // TokenAccountNotFoundError can be possible if the associated address has already received some lamports,
            // becoming a system account. Assuming program derived addressing is safe, this is the only case for the
            // TokenInvalidAccountOwnerError in this code path.
            if (error instanceof spl_token_1.TokenAccountNotFoundError || error instanceof spl_token_1.TokenInvalidAccountOwnerError) {
                // As this isn't atomic, it's possible others can create associated accounts meanwhile.
                instructions.push((0, spl_token_1.createAssociatedTokenAccountInstruction)(wallet.publicKey, destAta, new web3_js_1.PublicKey(toPubkey), new web3_js_1.PublicKey(mint), isToken2022 ? spl_token_1.TOKEN_2022_PROGRAM_ID : spl_token_1.TOKEN_PROGRAM_ID, spl_token_1.ASSOCIATED_TOKEN_PROGRAM_ID));
            }
            else {
                return null;
            }
        }
        const amount = Number((fundAmount * 10 ** decimals).toFixed(0));
        if (isToken2022) {
            instructions.push((0, spl_token_1.createTransferCheckedInstruction)(sourceAta, new web3_js_1.PublicKey(mint), destAta, wallet.publicKey, amount, decimals, [], spl_token_1.TOKEN_2022_PROGRAM_ID));
        }
        else {
            instructions.push((0, spl_token_1.createTransferInstruction)(sourceAta, destAta, wallet.publicKey, amount));
        }
        let retires = 0;
        do {
            try {
                const txid = await (0, v0_transaction_1.sendTransactionV0)(config_1.connection, [
                    web3_js_1.ComputeBudgetProgram.setComputeUnitPrice({
                        microLamports: 100000,
                    }),
                    web3_js_1.ComputeBudgetProgram.setComputeUnitLimit({
                        units: 200000,
                    }),
                    ...instructions
                ], [wallet]);
                if (!txid) {
                    retires++;
                }
                else {
                    console.log("Transfer SPL:", `https://solscan.io/tx/${txid}`);
                    retires = 100;
                    return txid;
                }
            }
            catch (e) {
                retires++;
                console.log(`Take Transfer SPL Failed ${retires}/5`);
            }
        } while (retires < 5);
    }
}
exports.JupiterService = JupiterService;
// singleton instance for all swap operations
exports.jupiterService = new JupiterService();
exports.default = JupiterService;
