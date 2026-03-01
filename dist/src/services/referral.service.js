"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkReferralFeeSent = exports.update_channel_id = exports.getReferralList = exports.get_referral_amount = exports.get_referral_num = exports.get_referrer_info = exports.get_referral_info = void 0;
const user_service_1 = require("./user.service");
const stats_aggregator_1 = require("./stats.aggregator");
const referral_history_1 = __importDefault(require("../models/referral.history"));
const referral_history_2 = require("../controllers/referral.history");
const web3_js_1 = require("@solana/web3.js");
const referral_channel_service_1 = require("./referral.channel.service");
const get_referral_info = async (username) => {
    let userInfo = await user_service_1.UserService.findOne({ username: username });
    let referral_code = userInfo?.referral_code;
    if (referral_code == '') {
        return ({ referral: false });
    }
    let referral_date = userInfo?.referral_date ?? new Date();
    let inputDate = new Date(referral_date);
    // Calculate the current date after 45 days
    let currentDateAfter45Days = inputDate.getTime() + (45 * 24 * 60 * 60 * 1000);
    // Calculate the current date after 90 days
    let currentDateAfter90Days = inputDate.getTime() + (90 * 24 * 60 * 60 * 1000);
    // Referral option fixed per Coin Hunter model
    let referral_option = 20;
    let referrerInfo = await user_service_1.UserService.findOne({ referrer_code: referral_code });
    return {
        referral: true,
        referral_option: referral_option,
        uniquecode: userInfo?.referral_code ?? "",
        referral_address: referrerInfo?.referrer_wallet == "" ? referrerInfo?.wallet_address : referrerInfo?.referrer_wallet,
        referral_link: `https://t.me/${process.env.BOT_USERNAME || "CoinHunterBot"}?start=r_${userInfo?.referral_code}`
    };
};
exports.get_referral_info = get_referral_info;
const get_referrer_info = async (username) => {
    let userInfo = await user_service_1.UserService.findOne({ username: username });
    return {
        uniquecode: userInfo?.referrer_code ?? "",
        schedule: userInfo?.schedule ?? "60"
    };
};
exports.get_referrer_info = get_referrer_info;
const get_referral_num = async (uniquecode) => {
    let userList = await user_service_1.UserService.find({ referral_code: uniquecode });
    return { num: userList.length };
};
exports.get_referral_num = get_referral_num;
const get_referral_amount = async (uniquecode) => {
    let referalList = await referral_history_1.default.find({ uniquecode: uniquecode });
    let totalAmount = 0;
    for (let index = 0; index < referalList.length; index++) {
        totalAmount += referalList[index].amount;
    }
    return { totalAmount: totalAmount / 100000 / 10000 };
};
exports.get_referral_amount = get_referral_amount;
const getReferralList = async () => {
    try {
        const referralChannelService = new referral_channel_service_1.ReferralChannelService();
        const result = await referralChannelService.getAllReferralChannels();
        return result;
    }
    catch (e) {
        return null;
    }
};
exports.getReferralList = getReferralList;
// export const getReferralList = async () => {
//     let userInfo = await UserService.find({});
//     let res = userInfo?.map((item) => ({
//         username: item.username,
//         uniquecode: item.referrer_code,
//         schedule: item.schedule ?? "60"
//     }))
//     return res;
// }
const update_channel_id = async (username, idx, channelId) => {
    try {
        const refdata = {
            username,
            arrayIdx: idx,
            channelId
        };
        return null;
    }
    catch (error) {
        return null;
    }
};
exports.update_channel_id = update_channel_id;
const checkReferralFeeSent = async (total_fee_in_sol, username) => {
    try {
        console.log("Calculate Referral Fee to wallet starts");
        // const maxRetry = 30;
        // let retries = 0;
        // while (retries < maxRetry) {
        //     await wait(2_000);
        //     retries++;
        //     const tx = await connection.getSignatureStatus(signature, {
        //         searchTransactionHistory: false,
        //     });
        //     if (tx?.value?.err) {
        //         console.log("Transaction not confirmed: Failed");
        //         retries = maxRetry * 2;
        //         break;
        //     }
        //     if (tx?.value?.confirmationStatus === "confirmed") {
        //         retries = 0;
        //         console.log("Transaction confirmed!!!");
        //         break;
        //     }
        // }
        // if (retries == maxRetry * 2) return null;
        // if (retries > 0) return undefined;
        // connection.getSignatureStatus(signature, {
        //     searchTransactionHistory: false,
        // })
        let ref_info = await (0, exports.get_referral_info)(username);
        if (!ref_info)
            return undefined;
        const { referral_option, referral_address } = ref_info;
        if (!referral_address)
            return undefined;
        const referralFeePercent = 20; // 20%
        const referralFee = Number((total_fee_in_sol * referralFeePercent / 100).toFixed(0));
        const referralWallet = new web3_js_1.PublicKey(referral_address);
        if (referralFee > 0) {
            // If referral amount exist, you can store this data into the database
            // to calculate total revenue..
            await referral_history_2.ReferralHistoryControler.create({
                username: username,
                uniquecode: ref_info.uniquecode,
                referrer_address: referralWallet,
                amount: referralFee
            });
            await stats_aggregator_1.StatsAggregator.recordReferralTxn(ref_info.uniquecode, Number(referralFee) / 1000000000);
            console.log("Calculate Referral Fee to wallet ends");
        }
        return true;
    }
    catch (e) {
        console.log("CheckReferralFeeSent Failed");
    }
};
exports.checkReferralFeeSent = checkReferralFeeSent;
