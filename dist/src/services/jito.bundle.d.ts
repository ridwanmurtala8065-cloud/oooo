export declare const endpoints: {
    ams: string;
    ger: string;
    ny: string;
    tokyo: string;
};
export declare const JitoTipAmount = 750000;
export declare const tipAccounts: string[];
export declare class JitoBundleService {
    endpoint: string;
    constructor();
    updateRegion(): void;
    sendBundle(serializedTransaction: Uint8Array): Promise<any>;
    sendTransaction(serializedTransaction: Uint8Array): Promise<any>;
    getBundleStatus(bundleId: string): Promise<boolean>;
}
//# sourceMappingURL=jito.bundle.d.ts.map