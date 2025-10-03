"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var NeonAuthService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.NeonAuthService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const neon_auth_config_1 = require("../config/neon-auth.config");
let NeonAuthService = NeonAuthService_1 = class NeonAuthService {
    constructor(configService) {
        this.configService = configService;
        this.logger = new common_1.Logger(NeonAuthService_1.name);
        this.config = (0, neon_auth_config_1.createNeonAuthConfig)(configService);
        this.logger.log('🔐 [Neon Auth] Serviço inicializado com sucesso');
    }
    isMockMode() {
        return this.config.projectId === 'mock-project-id' ||
            this.config.secretKey === 'mock-secret-key' ||
            this.config.publicKey === 'mock-public-key';
    }
    makeRequest(endpoint_1) {
        return __awaiter(this, arguments, void 0, function* (endpoint, options = {}) {
            if (this.isMockMode()) {
                return this.getMockResponse(endpoint, options);
            }
            const url = `${this.config.baseUrl}/api/v1${endpoint}`;
            const defaultHeaders = {
                'Authorization': `Bearer ${this.config.secretKey}`,
                'Content-Type': 'application/json',
            };
            const response = yield fetch(url, Object.assign(Object.assign({}, options), { headers: Object.assign(Object.assign({}, defaultHeaders), options.headers) }));
            if (!response.ok) {
                throw new Error(`Neon Auth API error: ${response.status} ${response.statusText}`);
            }
            return response.json();
        });
    }
    getMockResponse(endpoint, options = {}) {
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
    createUser(email, password, displayName) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`👤 [Neon Auth] Criando usuário: ${email}`);
                const user = yield this.makeRequest('/users', {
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
            }
            catch (error) {
                this.logger.error(`❌ [Neon Auth] Erro ao criar usuário: ${error.message}`);
                throw error;
            }
        });
    }
    getUserByEmail(email) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🔍 [Neon Auth] Buscando usuário por email: ${email}`);
                const users = yield this.makeRequest(`/users?email=${encodeURIComponent(email)}`);
                if (users.length === 0) {
                    this.logger.log(`⚠️ [Neon Auth] Usuário não encontrado: ${email}`);
                    return null;
                }
                this.logger.log(`✅ [Neon Auth] Usuário encontrado: ${users[0].id}`);
                return users[0];
            }
            catch (error) {
                this.logger.error(`❌ [Neon Auth] Erro ao buscar usuário: ${error.message}`);
                throw error;
            }
        });
    }
    getUserById(userId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🔍 [Neon Auth] Buscando usuário por ID: ${userId}`);
                const user = yield this.makeRequest(`/users/${userId}`);
                this.logger.log(`✅ [Neon Auth] Usuário encontrado: ${user.id}`);
                return user;
            }
            catch (error) {
                this.logger.error(`❌ [Neon Auth] Erro ao buscar usuário: ${error.message}`);
                throw error;
            }
        });
    }
    updateUser(userId, updates) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🔄 [Neon Auth] Atualizando usuário: ${userId}`);
                const user = yield this.makeRequest(`/users/${userId}`, {
                    method: 'PATCH',
                    body: JSON.stringify(updates),
                });
                this.logger.log(`✅ [Neon Auth] Usuário atualizado com sucesso: ${user.id}`);
                return user;
            }
            catch (error) {
                this.logger.error(`❌ [Neon Auth] Erro ao atualizar usuário: ${error.message}`);
                throw error;
            }
        });
    }
    deleteUser(userId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🗑️ [Neon Auth] Deletando usuário: ${userId}`);
                yield this.makeRequest(`/users/${userId}`, {
                    method: 'DELETE',
                });
                this.logger.log(`✅ [Neon Auth] Usuário deletado com sucesso: ${userId}`);
            }
            catch (error) {
                this.logger.error(`❌ [Neon Auth] Erro ao deletar usuário: ${error.message}`);
                throw error;
            }
        });
    }
    verifyToken(token) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🔍 [Neon Auth] Verificando token`);
                const result = yield this.makeRequest('/tokens/verify', {
                    method: 'POST',
                    body: JSON.stringify({ token }),
                });
                this.logger.log(`✅ [Neon Auth] Token válido para usuário: ${result.userId}`);
                return result;
            }
            catch (error) {
                this.logger.error(`❌ [Neon Auth] Token inválido: ${error.message}`);
                throw error;
            }
        });
    }
    createSession(userId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🔐 [Neon Auth] Criando sessão para usuário: ${userId}`);
                const session = yield this.makeRequest('/sessions', {
                    method: 'POST',
                    body: JSON.stringify({
                        userId,
                        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
                    }),
                });
                this.logger.log(`✅ [Neon Auth] Sessão criada com sucesso: ${session.id}`);
                return session;
            }
            catch (error) {
                this.logger.error(`❌ [Neon Auth] Erro ao criar sessão: ${error.message}`);
                throw error;
            }
        });
    }
    getConnectedAccount(userId, provider) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🔗 [Neon Auth] Buscando conta conectada: ${provider} para usuário: ${userId}`);
                const accounts = yield this.makeRequest(`/connected-accounts?userId=${userId}&provider=${provider}`);
                if (accounts.length === 0) {
                    this.logger.log(`⚠️ [Neon Auth] Conta conectada não encontrada: ${provider}`);
                    return null;
                }
                this.logger.log(`✅ [Neon Auth] Conta conectada encontrada: ${accounts[0].id}`);
                return accounts[0];
            }
            catch (error) {
                this.logger.error(`❌ [Neon Auth] Erro ao buscar conta conectada: ${error.message}`);
                throw error;
            }
        });
    }
    getAccessToken(userId, provider) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🔑 [Neon Auth] Obtendo token de acesso: ${provider} para usuário: ${userId}`);
                const account = yield this.getConnectedAccount(userId, provider);
                if (!account) {
                    throw new Error(`Conta conectada não encontrada: ${provider}`);
                }
                const token = yield this.makeRequest(`/connected-accounts/${account.id}/access-token`);
                this.logger.log(`✅ [Neon Auth] Token de acesso obtido com sucesso`);
                return token;
            }
            catch (error) {
                this.logger.error(`❌ [Neon Auth] Erro ao obter token de acesso: ${error.message}`);
                throw error;
            }
        });
    }
};
exports.NeonAuthService = NeonAuthService;
exports.NeonAuthService = NeonAuthService = NeonAuthService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], NeonAuthService);
//# sourceMappingURL=neon-auth.service.js.map