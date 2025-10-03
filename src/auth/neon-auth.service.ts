import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NeonAuthConfig, createNeonAuthConfig } from '../config/neon-auth.config';

@Injectable()
export class NeonAuthService {
  private readonly logger = new Logger(NeonAuthService.name);
  private readonly config: NeonAuthConfig;

  constructor(private configService: ConfigService) {
    this.config = createNeonAuthConfig(configService);
    this.logger.log('🔐 [Neon Auth] Serviço inicializado com sucesso');
  }

  /**
   * Verifica se está em modo mock
   */
  private isMockMode(): boolean {
    return this.config.projectId === 'mock-project-id' || 
           this.config.secretKey === 'mock-secret-key' || 
           this.config.publicKey === 'mock-public-key';
  }

  /**
   * Faz uma requisição HTTP para a API do Neon Auth
   */
  private async makeRequest(endpoint: string, options: RequestInit = {}) {
    // Se estiver em modo mock, retornar dados simulados
    if (this.isMockMode()) {
      return this.getMockResponse(endpoint, options);
    }

    const url = `${this.config.baseUrl}/api/v1${endpoint}`;
    
    const defaultHeaders = {
      'Authorization': `Bearer ${this.config.secretKey}`,
      'Content-Type': 'application/json',
    };

    const response = await fetch(url, {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
    });

    if (!response.ok) {
      throw new Error(`Neon Auth API error: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Retorna respostas mock para desenvolvimento
   */
  private getMockResponse(endpoint: string, options: RequestInit = {}) {
    const method = options.method || 'GET';
    
    if (endpoint.includes('/users') && method === 'POST') {
      return {
        id: `mock-user-${Date.now()}`,
        email: 'mock@example.com',
        displayName: 'Mock User',
        emailVerified: false,
        createdAt: new Date(),
      };
    }
    
    if (endpoint.includes('/users') && method === 'GET') {
      return {
        id: `mock-user-${Date.now()}`,
        email: 'mock@example.com',
        displayName: 'Mock User',
        emailVerified: true,
        createdAt: new Date(),
      };
    }
    
    if (endpoint.includes('/tokens/verify')) {
      return {
        userId: `mock-user-${Date.now()}`,
        valid: true,
        expiresAt: new Date(Date.now() + 3600000),
      };
    }
    
    if (endpoint.includes('/connected-accounts')) {
      return [{
        id: `mock-account-${Date.now()}`,
        userId: `mock-user-${Date.now()}`,
        provider: 'google',
        createdAt: new Date(),
      }];
    }
    
    return { success: true };
  }

  /**
   * Cria um usuário no Neon Auth
   */
  async createUser(email: string, password?: string, displayName?: string) {
    try {
      this.logger.log(`👤 [Neon Auth] Criando usuário: ${email}`);

      const user = await this.makeRequest('/users', {
        method: 'POST',
        body: JSON.stringify({
          email,
          password,
          displayName,
          emailVerified: false,
        }),
      });

      this.logger.log(`✅ [Neon Auth] Usuário criado com sucesso: ${user.id}`);
      return user;
    } catch (error) {
      this.logger.error(`❌ [Neon Auth] Erro ao criar usuário: ${error.message}`);
      throw error;
    }
  }

  /**
   * Busca um usuário por email
   */
  async getUserByEmail(email: string) {
    try {
      this.logger.log(`🔍 [Neon Auth] Buscando usuário por email: ${email}`);

      const users = await this.makeRequest(`/users?email=${encodeURIComponent(email)}`);

      if (users.length === 0) {
        this.logger.log(`⚠️ [Neon Auth] Usuário não encontrado: ${email}`);
        return null;
      }

      this.logger.log(`✅ [Neon Auth] Usuário encontrado: ${users[0].id}`);
      return users[0];
    } catch (error) {
      this.logger.error(`❌ [Neon Auth] Erro ao buscar usuário: ${error.message}`);
      throw error;
    }
  }

  /**
   * Busca um usuário por ID
   */
  async getUserById(userId: string) {
    try {
      this.logger.log(`🔍 [Neon Auth] Buscando usuário por ID: ${userId}`);

      const user = await this.makeRequest(`/users/${userId}`);

      this.logger.log(`✅ [Neon Auth] Usuário encontrado: ${user.id}`);
      return user;
    } catch (error) {
      this.logger.error(`❌ [Neon Auth] Erro ao buscar usuário: ${error.message}`);
      throw error;
    }
  }

  /**
   * Atualiza um usuário
   */
  async updateUser(userId: string, updates: {
    email?: string;
    displayName?: string;
    emailVerified?: boolean;
  }) {
    try {
      this.logger.log(`🔄 [Neon Auth] Atualizando usuário: ${userId}`);

      const user = await this.makeRequest(`/users/${userId}`, {
        method: 'PATCH',
        body: JSON.stringify(updates),
      });

      this.logger.log(`✅ [Neon Auth] Usuário atualizado com sucesso: ${user.id}`);
      return user;
    } catch (error) {
      this.logger.error(`❌ [Neon Auth] Erro ao atualizar usuário: ${error.message}`);
      throw error;
    }
  }

  /**
   * Deleta um usuário
   */
  async deleteUser(userId: string) {
    try {
      this.logger.log(`🗑️ [Neon Auth] Deletando usuário: ${userId}`);

      await this.makeRequest(`/users/${userId}`, {
        method: 'DELETE',
      });

      this.logger.log(`✅ [Neon Auth] Usuário deletado com sucesso: ${userId}`);
    } catch (error) {
      this.logger.error(`❌ [Neon Auth] Erro ao deletar usuário: ${error.message}`);
      throw error;
    }
  }

  /**
   * Verifica se um token é válido
   */
  async verifyToken(token: string) {
    try {
      this.logger.log(`🔍 [Neon Auth] Verificando token`);

      const result = await this.makeRequest('/tokens/verify', {
        method: 'POST',
        body: JSON.stringify({ token }),
      });

      this.logger.log(`✅ [Neon Auth] Token válido para usuário: ${result.userId}`);
      return result;
    } catch (error) {
      this.logger.error(`❌ [Neon Auth] Token inválido: ${error.message}`);
      throw error;
    }
  }

  /**
   * Cria uma sessão para um usuário
   */
  async createSession(userId: string) {
    try {
      this.logger.log(`🔐 [Neon Auth] Criando sessão para usuário: ${userId}`);

      const session = await this.makeRequest('/sessions', {
        method: 'POST',
        body: JSON.stringify({
          userId,
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 dias
        }),
      });

      this.logger.log(`✅ [Neon Auth] Sessão criada com sucesso: ${session.id}`);
      return session;
    } catch (error) {
      this.logger.error(`❌ [Neon Auth] Erro ao criar sessão: ${error.message}`);
      throw error;
    }
  }

  /**
   * Obtém informações de uma conta conectada (Google, etc.)
   */
  async getConnectedAccount(userId: string, provider: string) {
    try {
      this.logger.log(`🔗 [Neon Auth] Buscando conta conectada: ${provider} para usuário: ${userId}`);

      const accounts = await this.makeRequest(`/connected-accounts?userId=${userId}&provider=${provider}`);

      if (accounts.length === 0) {
        this.logger.log(`⚠️ [Neon Auth] Conta conectada não encontrada: ${provider}`);
        return null;
      }

      this.logger.log(`✅ [Neon Auth] Conta conectada encontrada: ${accounts[0].id}`);
      return accounts[0];
    } catch (error) {
      this.logger.error(`❌ [Neon Auth] Erro ao buscar conta conectada: ${error.message}`);
      throw error;
    }
  }

  /**
   * Obtém o token de acesso de uma conta conectada
   */
  async getAccessToken(userId: string, provider: string) {
    try {
      this.logger.log(`🔑 [Neon Auth] Obtendo token de acesso: ${provider} para usuário: ${userId}`);

      const account = await this.getConnectedAccount(userId, provider);
      if (!account) {
        throw new Error(`Conta conectada não encontrada: ${provider}`);
      }

      const token = await this.makeRequest(`/connected-accounts/${account.id}/access-token`);

      this.logger.log(`✅ [Neon Auth] Token de acesso obtido com sucesso`);
      return token;
    } catch (error) {
      this.logger.error(`❌ [Neon Auth] Erro ao obter token de acesso: ${error.message}`);
      throw error;
    }
  }
}
