import { Connection, Keypair, TransactionInstruction } from "@solana/web3.js";
export declare function sendTransactionV0(connection: Connection, instructions: TransactionInstruction[], payers: Keypair[]): Promise<string | null>;
export declare const getSignatureStatus: (signature: string) => Promise<boolean>;
//# sourceMappingURL=v0.transaction.d.ts.map