"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.JupiterService = void 0;
const fee_tier_service_1 = require("./fee.tier.service");
const spl_token_1 = require("@solana/spl-token");
const web3_js_1 = require("@solana/web3.js");
const api_1 = require("@jup-ag/api");
const bs58_1 = __importDefault(require("bs58"));
const config_1 = require("../config");
const jupiter_transaction_sender_1 = require("../utils/jupiter.transaction.sender");
const get_signature_1 = require("../utils/get.signature");
const v0_transaction_1 = require("../utils/v0.transaction");
const JUPITER_BASE_PATH = process.env.JUPITER_BASE_PATH || "https://quote-api.jup.ag/v6";
exports.JupiterService = {
    swapToken: async (pk, inputMint, outputMint, decimal, _amount, _slippage, gasFee, isFeeBurn, username) => {
        try {
            let total_fee_in_sol = 0;
            let total_fee_in_token = 0;
            const is_buy = inputMint === spl_token_1.NATIVE_MINT.toString();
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
            // const config = {
            //   basePath: JUPITER_BASE_PATH
            // }
            // const jupiterQuoteApi = createJupiterApiClient(config);
            const jupiterQuoteApi = (0, api_1.createJupiterApiClient)();
            const quotegetOpts = {
                inputMint,
                outputMint,
                amount,
                slippageBps,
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
                // prioritizationFeeLamports: Number(gasfeeValue.toFixed(0)),
                // prioritizationFeeLamports: {
                //   autoMultiplier: 10,
                // }
                prioritizationFeeLamports: {
                    jitoTipLamports: 1500000,
                }
            };
            const swapResult = await jupiterQuoteApi.swapPost({ swapRequest: swapReqOpts });
            console.log("🚀 Got Swap Result ~", Date.now());
            // Serialize the transaction
            const swapTransactionBuf = Buffer.from(swapResult.swapTransaction, "base64");
            var transaction = web3_js_1.VersionedTransaction.deserialize(swapTransactionBuf);
            // Sign the transaction
            transaction.sign([wallet]);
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
            const serializedTransaction = Buffer.from(transaction.serialize());
            const blockhash = transaction.message.recentBlockhash;
            // if (blockhash) return;
            const transactionResponse = await (0, jupiter_transaction_sender_1.transactionSenderAndConfirmationWaiter)({
                connection: config_1.connection,
                serializedTransaction,
                blockhashWithExpiryBlockHeight: {
                    blockhash,
                    lastValidBlockHeight: swapResult.lastValidBlockHeight,
                },
            });
            // If we are not getting a response back, the transaction has not confirmed.
            if (!transactionResponse) {
                console.error("Transaction not confirmed");
                return;
            }
            if (transactionResponse.meta?.err) {
                console.error(transactionResponse.meta?.err);
                return null;
            }
            // console.log(`https://solscan.io/tx/${signature}`);
            return {
                quote,
                signature,
                total_fee_in_sol,
                total_fee_in_token
            };
        }
        catch (e) {
            console.log("SwapToken Failed", e);
            return null;
        }
    },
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
    transferFeeSOL: async (fee, wallet) => {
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
    },
    transferSOL: async (fundAmount, decimals, toPubkey, pk, lamports = 5000, units = 20000) => {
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
    },
    transferSPL: async (mint, fundAmount, decimals, toPubkey, pk, isToken2022) => {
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
};
