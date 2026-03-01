import { LiquidityPoolKeys } from "@raydium-io/raydium-sdk";
import { Connection, PublicKey, KeyedAccountInfo } from "@solana/web3.js";
import { MinimalMarketLayoutV3 } from "./market";
export interface MinimalTokenAccountData {
    mint: PublicKey;
    poolKeys?: LiquidityPoolKeys;
    market?: MinimalMarketLayoutV3;
}
export declare function saveTokenAccount(mint: PublicKey, accountData: MinimalMarketLayoutV3): Promise<MinimalTokenAccountData | undefined>;
export declare function checkMintable(vault: PublicKey): Promise<boolean | undefined>;
export declare function getTop10HoldersPercent(connection: Connection, mint: string, supply: number): Promise<number>;
export declare function processOpenBookMarket(updatedAccountInfo: KeyedAccountInfo): Promise<void>;
export declare const runListener: () => Promise<void>;
//# sourceMappingURL=raydium.d.ts.map