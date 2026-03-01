import { Commitment, Connection, PublicKey } from "@solana/web3.js";
import { LiquidityPoolKeys, TokenAccount, LiquidityStateV4 } from "@raydium-io/raydium-sdk";
import { MinimalMarketLayoutV3 } from "../market";
export declare const RAYDIUM_LIQUIDITY_PROGRAM_ID_CLMM: PublicKey;
export declare const RAYDIUM_LIQUIDITY_PROGRAM_ID_V4: PublicKey;
export declare const OPENBOOK_PROGRAM_ID: PublicKey;
export declare const MINIMAL_MARKET_STATE_LAYOUT_V3: import("@raydium-io/raydium-sdk").Structure<PublicKey, "", {
    bids: PublicKey;
    asks: PublicKey;
    eventQueue: PublicKey;
}>;
export declare function createPoolKeys(id: PublicKey, accountData: LiquidityStateV4, minimalMarketLayoutV3: MinimalMarketLayoutV3): LiquidityPoolKeys;
export declare function getTokenAccounts(connection: Connection, owner: PublicKey, commitment?: Commitment): Promise<TokenAccount[]>;
export declare const convertDBForPoolStateV4: (poolstate: any) => LiquidityStateV4;
//# sourceMappingURL=liquidity.d.ts.map