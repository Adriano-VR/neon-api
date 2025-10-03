import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NeonAuthConfig, createNeonAuthConfig } from '../config/neon-auth.config';

@Injectable()
export class NeonAuthServiceMock {
  private readonly logger = new Logger(NeonAuthServiceMock.name);
  private readonly config: NeonAuthConfig;

  constructor(private configService: ConfigService) {
    this.config = createNeonAuthConfig(configService);
    this.logger.log('🔐 [Neon Auth Mock] Serviço inicializado com sucesso');
  }

  /**
   * Cria um usuário no Neon Auth (mock)
   */
  async createUser(email: string, password?: string, displayName?: string) {
    try {
      this.logger.log(`👤 [Neon Auth Mock] Criando usuário: ${email}`);

      // Simular criação de usuário
      const user = {
        id: `mock-user-${Date.now()}`,
        email,
        displayName,
        emailVerified: false,
        createdAt: new Date(),
      };

      this.logger.log(`✅ [Neon Auth Mock] Usuário criado com sucesso: ${user.id}`);
      return user;
    } catch (error) {
      this.logger.error(`❌ [Neon Auth Mock] Erro ao criar usuário: ${error.message}`);
      throw error;
    }
  }

  /**
   * Busca um usuário por email (mock)
   */
  async getUserByEmail(email: string) {
    try {
      this.logger.log(`🔍 [Neon Auth Mock] Buscando usuário por email: ${email}`);

      // Simular busca de usuário
      const user = {
        id: `mock-user-${Date.now()}`,
        email,
        displayName: 'Mock User',
        emailVerified: true,
        createdAt: new Date(),
      };

      this.logger.log(`✅ [Neon Auth Mock] Usuário encontrado: ${user.id}`);
      return user;
    } catch (error) {
      this.logger.error(`❌ [Neon Auth Mock] Erro ao buscar usuário: ${error.message}`);
      throw error;
    }
  }

  /**
   * Busca um usuário por ID (mock)
   */
  async getUserById(userId: string) {
    try {
      this.logger.log(`🔍 [Neon Auth Mock] Buscando usuário por ID: ${userId}`);

      // Simular busca de usuário
      const user = {
        id: userId,
        email: 'mock@example.com',
        displayName: 'Mock User',
        emailVerified: true,
        createdAt: new Date(),
      };

      this.logger.log(`✅ [Neon Auth Mock] Usuário encontrado: ${user.id}`);
      return user;
    } catch (error) {
      this.logger.error(`❌ [Neon Auth Mock] Erro ao buscar usuário: ${error.message}`);
      throw error;
    }
  }

  /**
   * Verifica se um token é válido (mock)
   */
  async verifyToken(token: string) {
    try {
      this.logger.log(`🔍 [Neon Auth Mock] Verificando token`);

      // Simular verificação de token
      const result = {
        userId: `mock-user-${Date.now()}`,
        valid: true,
        expiresAt: new Date(Date.now() + 3600000), // 1 hora
      };

      this.logger.log(`✅ [Neon Auth Mock] Token válido para usuário: ${result.userId}`);
      return result;
    } catch (error) {
      this.logger.error(`❌ [Neon Auth Mock] Token inválido: ${error.message}`);
      throw error;
    }
  }

  /**
   * Obtém informações de uma conta conectada (mock)
   */
  async getConnectedAccount(userId: string, provider: string) {
    try {
      this.logger.log(`🔗 [Neon Auth Mock] Buscando conta conectada: ${provider} para usuário: ${userId}`);

      // Simular conta conectada
      const account = {
        id: `mock-account-${Date.now()}`,
        userId,
        provider,
        createdAt: new Date(),
      };

      this.logger.log(`✅ [Neon Auth Mock] Conta conectada encontrada: ${account.id}`);
      return account;
    } catch (error) {
      this.logger.error(`❌ [Neon Auth Mock] Erro ao buscar conta conectada: ${error.message}`);
      throw error;
    }
  }

  /**
   * Obtém o token de acesso de uma conta conectada (mock)
   */
  async getAccessToken(userId: string, provider: string) {
    try {
      this.logger.log(`🔑 [Neon Auth Mock] Obtendo token de acesso: ${provider} para usuário: ${userId}`);

      // Simular token de acesso
      const token = {
        accessToken: `mock-access-token-${Date.now()}`,
        expiresAt: new Date(Date.now() + 3600000), // 1 hora
        scopes: ['https://www.googleapis.com/auth/userinfo.email'],
      };

      this.logger.log(`✅ [Neon Auth Mock] Token de acesso obtido com sucesso`);
      return token;
    } catch (error) {
      this.logger.error(`❌ [Neon Auth Mock] Erro ao obter token de acesso: ${error.message}`);
      throw error;
    }
  }
}

