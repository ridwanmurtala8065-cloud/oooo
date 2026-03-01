export type WalletRecord = {
    id: string;
    name: string;
    address: string;
    enc_private_key: string;
    created_at: number;
};
export declare const WalletService: {
    ensureMigrated(username: string): Promise<void>;
    getWallets(username: string): Promise<{
        wallets: WalletRecord[];
        activeId: string;
    }>;
    getActiveWallet(username: string): Promise<WalletRecord>;
    getActivePrivateKey(username: string): Promise<string>;
    createWallet(username: string, name?: string): Promise<WalletRecord>;
    switchWallet(username: string, walletId: string): Promise<WalletRecord>;
    deleteWallet(username: string, walletId: string): Promise<void>;
    exportPrivateKey(username: string, walletId?: string): Promise<string>;
};
//# sourceMappingURL=wallet.service.d.ts.map