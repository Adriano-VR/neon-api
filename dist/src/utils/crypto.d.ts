interface ICryptoService {
    encrypt(text: string): string;
    decrypt(encryptedText: string): string;
}
export declare class CryptoService implements ICryptoService {
    private readonly algorithm;
    private readonly secretKey;
    constructor(secretKey?: string);
    encrypt(text: string): string;
    decrypt(encryptedText: string): string;
    isEncrypted(text: string): boolean;
}
export declare class CryptoServiceFactory {
    private static instance;
    static getInstance(secretKey?: string): CryptoService;
    static create(secretKey?: string): CryptoService;
}
declare const _default: CryptoService;
export default _default;
