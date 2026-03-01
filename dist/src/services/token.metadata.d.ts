import { Connection, PublicKey } from "@solana/web3.js";
import { TokenOverviewDataType, TokenSecurityInfoDataType } from "./birdeye.api.service";
export interface ITokenAccountInfo {
    mint: string;
    amount: number;
    name: string;
    symbol: string;
}
export interface MintExtention {
    extension: string;
    state: {
        newerTransferFee: {
            epoch: number;
            maximumFee: number;
            transferFeeBasisPoints: number;
        };
        olderTransferFee: {
            epoch: number;
            maximumFee: number;
            transferFeeBasisPoints: number;
        };
        transferFeeConfigAuthority: string;
        withdrawWithheldAuthority: string;
        withheldAmount: number;
    };
}
export interface MintParsedInfo {
    decimals: number;
    freezeAuthority: string | null;
    isInitialized: Boolean;
    mintAuthority: string | null;
    supply: string;
    extension?: MintExtention[];
}
export interface MintParsed {
    info: MintParsedInfo;
    type: string;
}
export interface MintData {
    program: string;
    parsed: MintParsed;
    space: number;
}
export declare const TokenService: {
    getTokenBySymbol: (symbol: string) => Promise<any>;
    getMintInfo: (mint: string) => Promise<{
        overview: TokenOverviewDataType;
        secureinfo: TokenSecurityInfoDataType;
    } | null>;
    getTokenSecurity: (mint: string) => Promise<any>;
    getTokenOverview: (mint: string) => Promise<any>;
    fetchSecurityInfo: (mint: PublicKey) => Promise<any>;
    fetchMetadataInfo: (mint: PublicKey) => Promise<any>;
    getSPLBalance: (mint: string, owner: string, isToken2022: boolean, isLive?: boolean) => Promise<number>;
    fetchSimpleMetaData: (mint: PublicKey) => Promise<{
        name: string;
        symbol: string;
    }>;
    getMintMetadata: (connection: Connection, mint: PublicKey) => Promise<MintData | undefined>;
    getSOLBalance: (owner: string, isLive?: boolean) => Promise<number>;
    getSOLPrice: () => Promise<number>;
    getSPLPrice: (mint: string) => Promise<number>;
    getTokenAccounts: (wallet: string) => Promise<Array<ITokenAccountInfo>>;
    getConnection: () => Connection;
};
//# sourceMappingURL=token.metadata.d.ts.map