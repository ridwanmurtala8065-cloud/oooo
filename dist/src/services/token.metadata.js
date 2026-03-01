"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TokenService = void 0;
const spl_token_1 = require("@solana/spl-token");
const config_1 = require("../config");
const js_1 = require("@metaplex-foundation/js");
const web3_js_1 = require("@solana/web3.js");
const redis_1 = __importDefault(require("./redis"));
const utils_1 = require("../utils");
const birdeye_api_service_1 = require("./birdeye.api.service");
const dexscreener_service_1 = require("./dexscreener.service");
const knownMints = [
    {
        mint: "FPymkKgpg1sLFbVao4JMk4ip8xb8C8uKqfMdARMobHaw",
        tokenName: "GrowSol",
        tokenSymbol: "$GRW",
    },
    {
        mint: "HKYX2jvwkdjbkbSdirAiQHqTCPQa3jD2DVRkAFHgFXXT",
        tokenName: "Print Protocol",
        tokenSymbol: "$PRINT",
    },
];
exports.TokenService = {
    getTokenBySymbol: async (symbol) => {
        try {
            if (!symbol)
                return null;
            const cleaned = symbol.replace(/\$/g, "").toUpperCase();
            // Check small known mints first
            const found = knownMints.find((m) => (m.tokenSymbol || "").replace(/\$/g, "").toUpperCase() === cleaned || (m.tokenName || "").toUpperCase() === cleaned);
            if (found)
                return { address: found.mint };
            // Check cache
            const cacheKey = `symbol_${cleaned}`;
            const cached = await redis_1.default.get(cacheKey);
            if (cached)
                return JSON.parse(cached);
            // Fallback: fetch the Solana token list from token-list repo
            try {
                const resp = await fetch('https://raw.githubusercontent.com/solana-labs/token-list/main/src/tokens/solana.tokenlist.json');
                if (!resp.ok)
                    throw new Error('Failed to fetch token list');
                const json = await resp.json();
                const tokens = json?.tokens || [];
                const match = tokens.find((t) => (t.symbol || '').toUpperCase() === cleaned);
                if (match && match.address) {
                    const res = { address: match.address };
                    await redis_1.default.set(cacheKey, JSON.stringify(res));
                    await redis_1.default.expire(cacheKey, 60 * 60 * 24); // cache 24h
                    return res;
                }
            }
            catch (e) {
                // ignore network errors; will return null below
            }
            return null;
        }
        catch (e) {
            return null;
        }
    },
    getMintInfo: async (mint) => {
        try {
            const overview = await exports.TokenService.getTokenOverview(mint);
            if (!overview)
                return null;
            const secureinfo = await exports.TokenService.getTokenSecurity(mint);
            const resdata = {
                overview,
                secureinfo
            };
            return resdata;
        }
        catch (e) {
            return null;
        }
    },
    getTokenSecurity: async (mint) => {
        const key = `${mint}_security`;
        const redisdata = await redis_1.default.get(key);
        if (redisdata) {
            return JSON.parse(redisdata);
        }
        try {
            const secureinfo = await birdeye_api_service_1.BirdEyeAPIService.getTokenSecurity(mint);
            await redis_1.default.set(key, JSON.stringify(secureinfo));
            await redis_1.default.expire(key, 30);
            return secureinfo;
        }
        catch (e) {
            // BirdEye unavailable - return null gracefully (security info is optional)
            return null;
        }
    },
    getTokenOverview: async (mint) => {
        const key = `${mint}_overview`;
        const redisdata = await redis_1.default.get(key);
        if (redisdata) {
            return JSON.parse(redisdata);
        }
        try {
            // Try DexScreener first (no API key required, works for all DEX tokens)
            const dexData = await dexscreener_service_1.DexScreenerService.getTokenData(mint);
            if (dexData && dexData.symbol && dexData.priceUsd) {
                const converted = {
                    address: mint,
                    symbol: dexData.symbol,
                    name: dexData.name,
                    price: parseFloat(dexData.priceUsd) || 0,
                    // DexScreener doesn't provide market cap; set fields to 0 so UI can read consistent keys
                    marketCap: 0,
                    mc: 0,
                    market_cap: 0,
                    marketCapUsd: 0,
                    liquidity: dexData.liquidity || 0,
                    liquidityUsd: dexData.liquidity || 0,
                    volume24h: dexData.volume24h || 0,
                };
                await redis_1.default.set(key, JSON.stringify(converted));
                await redis_1.default.expire(key, 30);
                return converted;
            }
        }
        catch (e) {
            // DexScreener failed, try BirdEye as fallback
        }
        try {
            // Fallback to BirdEye if DexScreener fails (for tokens not on DEX, if any)
            const overview = await birdeye_api_service_1.BirdEyeAPIService.getTokenOverview(mint);
            if (overview && overview.address) {
                await redis_1.default.set(key, JSON.stringify(overview));
                await redis_1.default.expire(key, 30);
                return overview;
            }
        }
        catch (e) {
            // Both failed
        }
        return null;
    },
    fetchSecurityInfo: async (mint) => {
        try {
            const key = `${mint}_security`;
            await redis_1.default.expire(key, 0);
            const data = await redis_1.default.get(key);
            if (data)
                return JSON.parse(data);
            let mintInfo;
            let token2022 = false;
            // spltoken and token2022
            try {
                mintInfo = await (0, spl_token_1.getMint)(config_1.connection, mint);
            }
            catch (error) {
                token2022 = true;
                mintInfo = await (0, spl_token_1.getMint)(config_1.connection, mint, config_1.COMMITMENT_LEVEL, spl_token_1.TOKEN_2022_PROGRAM_ID);
            }
            const mintdata = {
                token2022,
                address: mintInfo.address.toString(),
                mintAuthority: mintInfo.mintAuthority,
                supply: mintInfo.supply.toString(),
                decimals: mintInfo.decimals,
                isInitialized: mintInfo.isInitialized,
                freezeAuthority: mintInfo.freezeAuthority,
            };
            await redis_1.default.set(key, JSON.stringify(mintdata));
            if (mintInfo.freezeAuthority || mintInfo.freezeAuthority) {
                await redis_1.default.expire(key, 60);
            }
            else {
                await redis_1.default.expire(key, 24 * 3600);
            }
            return mintInfo;
        }
        catch (error) {
            console.log(error);
            return null;
        }
    },
    fetchMetadataInfo: async (mint) => {
        try {
            const filteredMints = knownMints.filter((item) => item.mint === mint.toString());
            if (filteredMints && filteredMints.length > 0) {
                const filteredMint = filteredMints[0];
                return {
                    tokenName: filteredMint.tokenName,
                    tokenSymbol: filteredMint.tokenSymbol,
                    website: "",
                    twitter: "",
                    telegram: ""
                };
            }
            const key = `${mint}_metadata`;
            const data = await redis_1.default.get(key);
            if (data)
                return JSON.parse(data);
            const metaplex = js_1.Metaplex.make(config_1.connection);
            const mintAddress = new web3_js_1.PublicKey(mint);
            let tokenName;
            let tokenSymbol;
            let website;
            let twitter;
            let telegram;
            const metadataAccount = metaplex
                .nfts()
                .pdas()
                .metadata({ mint: mintAddress });
            const metadataAccountInfo = await config_1.connection.getAccountInfo(metadataAccount);
            if (metadataAccountInfo) {
                const token = await metaplex.nfts().findByMint({ mintAddress: mintAddress });
                tokenName = token.name;
                tokenSymbol = token.symbol;
                if (token.json && token.json.extensions) {
                    website = token.json.extensions.website ?? "";
                    twitter = token.json.extensions.twitter ?? "";
                    telegram = token.json.extensions.twitter ?? "";
                }
            }
            await redis_1.default.set(key, JSON.stringify({
                tokenName,
                tokenSymbol,
                website,
                twitter,
                telegram
            }));
            return {
                tokenName,
                tokenSymbol,
                website,
                twitter,
                telegram
            };
        }
        catch (e) {
            return {
                tokenName: "",
                tokenSymbol: "",
                website: "",
                twitter: "",
                telegram: ""
            };
        }
    },
    getSPLBalance: async (mint, owner, isToken2022, isLive = false) => {
        let tokenBalance = 0;
        try {
            const key = `${owner}${mint}_balance`;
            const data = await redis_1.default.get(key);
            if (data && !isLive)
                return Number(data);
            const ata = (0, spl_token_1.getAssociatedTokenAddressSync)(new web3_js_1.PublicKey(mint), new web3_js_1.PublicKey(owner), true, isToken2022 ? spl_token_1.TOKEN_2022_PROGRAM_ID : spl_token_1.TOKEN_PROGRAM_ID, spl_token_1.ASSOCIATED_TOKEN_PROGRAM_ID);
            const balance = await config_1.connection.getTokenAccountBalance(ata);
            if (balance.value.uiAmount) {
                tokenBalance = balance.value.uiAmount;
                await redis_1.default.set(key, tokenBalance);
                await redis_1.default.expire(key, 10);
            }
        }
        catch (e) {
            tokenBalance = 0;
        }
        return tokenBalance;
    },
    fetchSimpleMetaData: async (mint) => {
        try {
            const metaPlex = new js_1.Metaplex(config_1.connection);
            const metadata = await metaPlex
                .nfts()
                .findByMint({ mintAddress: mint });
            const tokenName = metadata.name;
            const tokenSymbol = metadata.symbol;
            return {
                name: tokenName,
                symbol: tokenSymbol,
            };
        }
        catch (e) {
            return {
                name: "",
                symbol: "",
            };
        }
    },
    getMintMetadata: async (connection, mint) => {
        try {
            const key = `raymintmeta_${mint}`;
            const res = await redis_1.default.get(key);
            if (res) {
                return JSON.parse(res);
            }
            const mintdata = await connection.getParsedAccountInfo(mint);
            if (!mintdata || !mintdata.value) {
                return;
            }
            const data = mintdata.value.data;
            await redis_1.default.set(key, JSON.stringify(data));
            await redis_1.default.expire(key, 30);
            return data;
        }
        catch (e) {
            return undefined;
        }
    },
    getSOLBalance: async (owner, isLive = false) => {
        let solBalance = 0;
        try {
            const key = `${owner}_solbalance`;
            const data = await redis_1.default.get(key);
            if (data && !isLive)
                return Number(data);
            const sol = await config_1.connection.getBalance(new web3_js_1.PublicKey(owner));
            if (sol) {
                solBalance = sol / 10 ** 9;
                await redis_1.default.set(key, solBalance);
                await redis_1.default.expire(key, 10);
            }
        }
        catch (e) {
            solBalance = 0;
        }
        return solBalance;
    },
    getSOLPrice: async () => {
        return (0, utils_1.getPrice)(spl_token_1.NATIVE_MINT.toString());
    },
    getSPLPrice: async (mint) => {
        return (0, utils_1.getPrice)(mint);
    },
    getTokenAccounts: async (wallet) => {
        try {
            const key = `${wallet}_tokenaccounts`;
            const data = await redis_1.default.get(key);
            if (data)
                return JSON.parse(data);
            const results = await getaccounts(wallet);
            await redis_1.default.set(key, JSON.stringify(results));
            await redis_1.default.expire(key, 30);
            return results;
        }
        catch (e) {
            return [];
        }
    },
    getConnection: () => config_1.connection,
};
const getaccounts = async (owner) => {
    const results = [];
    const response = await fetch(config_1.MAINNET_RPC, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            jsonrpc: "2.0",
            method: "getTokenAccounts",
            id: "helius-test",
            params: {
                page: 1,
                limit: 100,
                "displayOptions": {
                    "showZeroBalance": false,
                },
                owner: owner,
            },
        }),
    });
    const data = await response.json();
    if (!data.result) {
        console.error("No result in the response", data);
        return [];
    }
    for (const account of data.result.token_accounts) {
        const { mint, amount } = account;
        let tokenName;
        let tokenSymbol;
        const { name, symbol } = await exports.TokenService.fetchSimpleMetaData(new web3_js_1.PublicKey(mint));
        tokenName = name;
        tokenSymbol = symbol;
        if (name === '' && symbol === '') {
            const res = await exports.TokenService.getMintInfo(mint);
            tokenName = res?.overview.name;
            tokenSymbol = res?.overview.symbol;
        }
        results.push({ mint, amount, name: tokenName, symbol: tokenSymbol });
    }
    return results;
};
