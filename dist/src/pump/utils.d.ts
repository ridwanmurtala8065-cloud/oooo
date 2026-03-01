import { Keypair } from "@solana/web3.js";
import { Connection, PublicKey, Transaction, TransactionInstruction } from "@solana/web3.js";
export declare function getKeyPairFromPrivateKey(key: string): Promise<Keypair>;
export declare function createTransaction(connection: Connection, instructions: TransactionInstruction[], payer: PublicKey, priorityFeeInSol?: number): Promise<Transaction>;
export declare function sendAndConfirmTransactionWrapper(connection: Connection, transaction: Transaction, signers: any[]): Promise<string | null>;
export declare function bufferFromUInt64(value: number | string): Buffer<ArrayBuffer>;
//# sourceMappingURL=utils.d.ts.map