import {
  createCipheriv,
  createDecipheriv,
  randomBytes,
  scryptSync,
} from 'crypto';

// Verificação da variável de ambiente será feita no construtor

/**
 * Interface para definir o contrato da classe de criptografia
 */
interface ICryptoService {
  encrypt(text: string): string;
  decrypt(encryptedText: string): string;
}

/**
 * Serviço responsável por criptografar e descriptografar API keys
 * Implementa os princípios SOLID e Clean Code
 */
export class CryptoService implements ICryptoService {
  private readonly algorithm = 'aes-256-gcm';
  private readonly secretKey: string;

  constructor(secretKey?: string) {
    // Usa a chave fornecida ou uma variável de ambiente
    this.secretKey =
      secretKey ||
      process.env.CRYPTO_SECRET_KEY ||
      'default-secret-key-change-in-production';

    if (this.secretKey === 'default-secret-key-change-in-production') {
      console.warn(
        '⚠️  Usando chave de criptografia padrão. Configure CRYPTO_SECRET_KEY em produção!',
      );
    }
  }

  /**
   * Criptografa uma string (API key)
   * @param text - Texto a ser criptografado
   * @returns string - Texto criptografado em formato base64
   */
  encrypt(text: string): string {
    try {
      if (!text || typeof text !== 'string') {
        throw new Error(
          'Texto para criptografia deve ser uma string não vazia',
        );
      }

      // Gera um salt aleatório
      const salt = randomBytes(16);

      // Deriva a chave usando scryptSync
      const key = scryptSync(this.secretKey, salt, 32);

      // Gera um IV (Initialization Vector) aleatório
      const iv = randomBytes(16);

      // Cria o cipher
      const cipher = createCipheriv(this.algorithm, key, iv);

      // Criptografa o texto
      let encrypted = cipher.update(text, 'utf8', 'hex');
      encrypted += cipher.final('hex');

      // Obtém o tag de autenticação
      const authTag = cipher.getAuthTag();

      // Combina salt, iv, authTag e texto criptografado
      const result = {
        salt: salt.toString('hex'),
        iv: iv.toString('hex'),
        authTag: authTag.toString('hex'),
        encrypted: encrypted,
      };

      // Retorna como string base64 para facilitar armazenamento
      return Buffer.from(JSON.stringify(result)).toString('base64');
    } catch (error) {
      throw new Error(`Erro ao criptografar: ${error.message}`);
    }
  }

  /**
   * Descriptografa uma string criptografada
   * @param encryptedText - Texto criptografado em formato base64
   * @returns string - Texto original descriptografado
   */
  decrypt(encryptedText: string): string {
    try {
      if (!encryptedText || typeof encryptedText !== 'string') {
        throw new Error('Texto criptografado deve ser uma string não vazia');
      }

      // Decodifica de base64
      const data = JSON.parse(
        Buffer.from(encryptedText, 'base64').toString('utf8'),
      );

      if (!data.salt || !data.iv || !data.authTag || !data.encrypted) {
        throw new Error('Formato de dados criptografados inválido');
      }

      // Converte de hex para Buffer
      const salt = Buffer.from(data.salt, 'hex');
      const iv = Buffer.from(data.iv, 'hex');
      const authTag = Buffer.from(data.authTag, 'hex');
      const encrypted = data.encrypted;

      // Deriva a chave usando o mesmo salt (síncrono)
      const key = scryptSync(this.secretKey, salt, 32);

      // Cria o decipher
      const decipher = createDecipheriv(this.algorithm, key, iv);
      decipher.setAuthTag(authTag);

      // Descriptografa
      let decrypted = decipher.update(encrypted, 'hex', 'utf8');
      decrypted += decipher.final('utf8');

      return decrypted;
    } catch (error) {
      throw new Error(`Erro ao descriptografar: ${error.message}`);
    }
  }

  /**
   * Verifica se um texto está criptografado com este serviço
   * @param text - Texto a ser verificado
   * @returns boolean - True se o texto parece estar criptografado
   */
  isEncrypted(text: string): boolean {
    try {
      if (!text || typeof text !== 'string') {
        return false;
      }

      // Tenta decodificar e verificar a estrutura
      const decoded = Buffer.from(text, 'base64').toString('utf8');
      const data = JSON.parse(decoded);

      return !!(data.salt && data.iv && data.authTag && data.encrypted);
    } catch {
      return false;
    }
  }
}

/**
 * Factory para criar instância do CryptoService
 * Implementa o padrão Factory Method
 */
export class CryptoServiceFactory {
  private static instance: CryptoService;

  /**
   * Cria ou retorna uma instância singleton do CryptoService
   * @param secretKey - Chave secreta opcional
   * @returns CryptoService
   */
  static getInstance(secretKey?: string): CryptoService {
    if (!this.instance) {
      this.instance = new CryptoService(secretKey);
    }
    return this.instance;
  }

  /**
   * Cria uma nova instância do CryptoService
   * @param secretKey - Chave secreta opcional
   * @returns CryptoService
   */
  static create(secretKey?: string): CryptoService {
    return new CryptoService(secretKey);
  }
}

// Exportação default para facilitar uso
export default CryptoServiceFactory.getInstance();
