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
var NeonAuthServiceMock_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.NeonAuthServiceMock = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const neon_auth_config_1 = require("../config/neon-auth.config");
let NeonAuthServiceMock = NeonAuthServiceMock_1 = class NeonAuthServiceMock {
    constructor(configService) {
        this.configService = configService;
        this.logger = new common_1.Logger(NeonAuthServiceMock_1.name);
        this.config = (0, neon_auth_config_1.createNeonAuthConfig)(configService);
        this.logger.log('🔐 [Neon Auth Mock] Serviço inicializado com sucesso');
    }
    createUser(email, password, displayName) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`👤 [Neon Auth Mock] Criando usuário: ${email}`);
                const user = {
                    id: `mock-user-${Date.now()}`,
                    email,
                    displayName,
                    emailVerified: false,
                    createdAt: new Date(),
                };
                this.logger.log(`✅ [Neon Auth Mock] Usuário criado com sucesso: ${user.id}`);
                return user;
            }
            catch (error) {
                this.logger.error(`❌ [Neon Auth Mock] Erro ao criar usuário: ${error.message}`);
                throw error;
            }
        });
    }
    getUserByEmail(email) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🔍 [Neon Auth Mock] Buscando usuário por email: ${email}`);
                const user = {
                    id: `mock-user-${Date.now()}`,
                    email,
                    displayName: 'Mock User',
                    emailVerified: true,
                    createdAt: new Date(),
                };
                this.logger.log(`✅ [Neon Auth Mock] Usuário encontrado: ${user.id}`);
                return user;
            }
            catch (error) {
                this.logger.error(`❌ [Neon Auth Mock] Erro ao buscar usuário: ${error.message}`);
                throw error;
            }
        });
    }
    getUserById(userId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🔍 [Neon Auth Mock] Buscando usuário por ID: ${userId}`);
                const user = {
                    id: userId,
                    email: 'mock@example.com',
                    displayName: 'Mock User',
                    emailVerified: true,
                    createdAt: new Date(),
                };
                this.logger.log(`✅ [Neon Auth Mock] Usuário encontrado: ${user.id}`);
                return user;
            }
            catch (error) {
                this.logger.error(`❌ [Neon Auth Mock] Erro ao buscar usuário: ${error.message}`);
                throw error;
            }
        });
    }
    verifyToken(token) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🔍 [Neon Auth Mock] Verificando token`);
                const result = {
                    userId: `mock-user-${Date.now()}`,
                    valid: true,
                    expiresAt: new Date(Date.now() + 3600000),
                };
                this.logger.log(`✅ [Neon Auth Mock] Token válido para usuário: ${result.userId}`);
                return result;
            }
            catch (error) {
                this.logger.error(`❌ [Neon Auth Mock] Token inválido: ${error.message}`);
                throw error;
            }
        });
    }
    getConnectedAccount(userId, provider) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🔗 [Neon Auth Mock] Buscando conta conectada: ${provider} para usuário: ${userId}`);
                const account = {
                    id: `mock-account-${Date.now()}`,
                    userId,
                    provider,
                    createdAt: new Date(),
                };
                this.logger.log(`✅ [Neon Auth Mock] Conta conectada encontrada: ${account.id}`);
                return account;
            }
            catch (error) {
                this.logger.error(`❌ [Neon Auth Mock] Erro ao buscar conta conectada: ${error.message}`);
                throw error;
            }
        });
    }
    getAccessToken(userId, provider) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🔑 [Neon Auth Mock] Obtendo token de acesso: ${provider} para usuário: ${userId}`);
                const token = {
                    accessToken: `mock-access-token-${Date.now()}`,
                    expiresAt: new Date(Date.now() + 3600000),
                    scopes: ['https://www.googleapis.com/auth/userinfo.email'],
                };
                this.logger.log(`✅ [Neon Auth Mock] Token de acesso obtido com sucesso`);
                return token;
            }
            catch (error) {
                this.logger.error(`❌ [Neon Auth Mock] Erro ao obter token de acesso: ${error.message}`);
                throw error;
            }
        });
    }
};
exports.NeonAuthServiceMock = NeonAuthServiceMock;
exports.NeonAuthServiceMock = NeonAuthServiceMock = NeonAuthServiceMock_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], NeonAuthServiceMock);
//# sourceMappingURL=neon-auth.service.mock.js.map