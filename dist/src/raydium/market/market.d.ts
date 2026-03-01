import { Commitment, Connection, PublicKey } from "@solana/web3.js";
import { GetStructureSchema } from "@raydium-io/raydium-sdk";
import { MINIMAL_MARKET_STATE_LAYOUT_V3 } from "../liquidity";
export type MinimalMarketStateLayoutV3 = typeof MINIMAL_MARKET_STATE_LAYOUT_V3;
export type MinimalMarketLayoutV3 = GetStructureSchema<MinimalMarketStateLayoutV3>;
export declare function getMinimalMarketV3(connection: Connection, marketId: PublicKey, commitment?: Commitment): Promise<MinimalMarketLayoutV3>;
export declare const convertDBForMarketV3: (market: any) => MinimalMarketLayoutV3;
//# sourceMappingURL=market.d.ts.map