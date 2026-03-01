import { ApiClmmConfigItem } from "@raydium-io/raydium-sdk";
import { AccountInfo, PublicKey } from "@solana/web3.js";
export declare function formatConfigInfo(id: PublicKey, account: AccountInfo<Buffer>): ApiClmmConfigItem;
export declare function formatClmmConfigs(programId: string): Promise<{
    [id: string]: ApiClmmConfigItem;
}>;
//# sourceMappingURL=formatClmmConfigs.d.ts.map