"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CryptoServiceFactory = exports.CryptoService = void 0;
const crypto_1 = require("crypto");
class CryptoService {
    constructor(secretKey) {
        this.algorithm = 'aes-256-gcm';
        this.secretKey =
            secretKey ||
                process.env.CRYPTO_SECRET_KEY ||
                'default-secret-key-change-in-production';
        if (this.secretKey === 'default-secret-key-change-in-production') {
            console.warn('⚠️  Usando chave de criptografia padrão. Configure CRYPTO_SECRET_KEY em produção!');
        }
    }
    encrypt(text) {
        try {
            if (!text || typeof text !== 'string') {
                throw new Error('Texto para criptografia deve ser uma string não vazia');
            }
            const salt = (0, crypto_1.randomBytes)(16);
            const key = (0, crypto_1.scryptSync)(this.secretKey, salt, 32);
            const iv = (0, crypto_1.randomBytes)(16);
            const cipher = (0, crypto_1.createCipheriv)(this.algorithm, key, iv);
            let encrypted = cipher.update(text, 'utf8', 'hex');
            encrypted += cipher.final('hex');
            const authTag = cipher.getAuthTag();
            const result = {
                salt: salt.toString('hex'),
                iv: iv.toString('hex'),
                authTag: authTag.toString('hex'),
                encrypted: encrypted,
            };
            return Buffer.from(JSON.stringify(result)).toString('base64');
        }
        catch (error) {
            throw new Error(`Erro ao criptografar: ${error.message}`);
        }
    }
    decrypt(encryptedText) {
        try {
            if (!encryptedText || typeof encryptedText !== 'string') {
                throw new Error('Texto criptografado deve ser uma string não vazia');
            }
            const data = JSON.parse(Buffer.from(encryptedText, 'base64').toString('utf8'));
            if (!data.salt || !data.iv || !data.authTag || !data.encrypted) {
                throw new Error('Formato de dados criptografados inválido');
            }
            const salt = Buffer.from(data.salt, 'hex');
            const iv = Buffer.from(data.iv, 'hex');
            const authTag = Buffer.from(data.authTag, 'hex');
            const encrypted = data.encrypted;
            const key = (0, crypto_1.scryptSync)(this.secretKey, salt, 32);
            const decipher = (0, crypto_1.createDecipheriv)(this.algorithm, key, iv);
            decipher.setAuthTag(authTag);
            let decrypted = decipher.update(encrypted, 'hex', 'utf8');
            decrypted += decipher.final('utf8');
            return decrypted;
        }
        catch (error) {
            throw new Error(`Erro ao descriptografar: ${error.message}`);
        }
    }
    isEncrypted(text) {
        try {
            if (!text || typeof text !== 'string') {
                return false;
            }
            const decoded = Buffer.from(text, 'base64').toString('utf8');
            const data = JSON.parse(decoded);
            return !!(data.salt && data.iv && data.authTag && data.encrypted);
        }
        catch (_a) {
            return false;
        }
    }
}
exports.CryptoService = CryptoService;
class CryptoServiceFactory {
    static getInstance(secretKey) {
        if (!this.instance) {
            this.instance = new CryptoService(secretKey);
        }
        return this.instance;
    }
    static create(secretKey) {
        return new CryptoService(secretKey);
    }
}
exports.CryptoServiceFactory = CryptoServiceFactory;
exports.default = CryptoServiceFactory.getInstance();
//# sourceMappingURL=crypto.js.map