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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const current_user_decorator_1 = require("../common/decorators/current-user.decorator");
const supabase_service_1 = require("../supabase/supabase.service");
const auth_service_1 = require("./auth.service");
const login_dto_1 = require("./dto/login.dto");
const oauth_callback_dto_1 = require("./dto/oauth-callback.dto");
const register_dto_1 = require("./dto/register.dto");
const jwt_auth_guard_1 = require("./jwt.auth.guard");
let AuthController = class AuthController {
    constructor(authService, supabaseService) {
        this.authService = authService;
        this.supabaseService = supabaseService;
    }
    register(registerDto) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.authService.register(registerDto);
        });
    }
    login(loginDto) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔐 [Auth] Tentativa de login00:', loginDto.email);
            return this.authService.login(loginDto);
        });
    }
    getProfile(user) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.authService.getProfile(user.id);
        });
    }
    refreshApiKey(user) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.authService.refreshApiKey(user.id);
        });
    }
    refresh(body) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.authService.refreshToken(body.refreshToken);
        });
    }
    validateToken(body) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const user = yield this.authService.validateToken(body.access_token);
                return {
                    valid: true,
                    user,
                };
            }
            catch (error) {
                console.log('⚠️ [Auth Controller] Token inválido - retornando resposta de validação');
                return {
                    valid: false,
                    message: 'Token inválido',
                };
            }
        });
    }
    signInWithGoogle(body) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔐 Recebendo requisição de login com Google');
            console.log('📅 Timestamp:', new Date().toISOString());
            console.log('📝 Body recebido:', JSON.stringify(body, null, 2));
            console.log('🎯 Token do convite:', body.invite_token || 'Nenhum');
            try {
                const result = yield this.authService.signInWithGoogle(body.invite_token);
                console.log('✅ Login com Google processado com sucesso');
                console.log('📤 Resposta enviada:', JSON.stringify(result, null, 2));
                return result;
            }
            catch (error) {
                console.error('❌ Erro no controller do Google:', error);
                console.error('🔍 Stack trace:', error.stack);
                throw error;
            }
        });
    }
    handleOAuthCallback(dto) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b;
            console.log('🔄 Recebendo callback do OAuth');
            console.log('📅 Timestamp:', new Date().toISOString());
            console.log('🆔 User ID:', dto.user.id);
            console.log('📧 Email:', dto.user.email);
            console.log('👤 Nome:', (_a = dto.user.user_metadata) === null || _a === void 0 ? void 0 : _a.name);
            console.log('🖼️ Avatar:', (_b = dto.user.user_metadata) === null || _b === void 0 ? void 0 : _b.avatar_url);
            console.log('🔍 Dados completos recebidos:', JSON.stringify(dto, null, 2));
            try {
                const result = yield this.authService.handleOAuthCallback(dto);
                console.log('✅ Callback do OAuth processado com sucesso');
                console.log('📤 Resposta enviada:', JSON.stringify(result, null, 2));
                return result;
            }
            catch (error) {
                console.error('❌ Erro no controller do callback:', error);
                console.error('🔍 Stack trace:', error.stack);
                throw error;
            }
        });
    }
    handleGoogleCallback(code, state, inviteToken) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b;
            console.log('🔄 Recebendo callback do Google OAuth');
            console.log('📅 Timestamp:', new Date().toISOString());
            console.log('📝 Code:', code ? 'Presente' : 'Ausente');
            console.log('🔐 State:', state ? 'Presente' : 'Ausente');
            console.log('🎯 Invite Token:', inviteToken ? 'Presente' : 'Ausente');
            if (!code) {
                console.error('❌ Code não fornecido');
                throw new common_1.BadRequestException('Código de autorização não fornecido');
            }
            try {
                const supabaseClient = this.supabaseService.getClient();
                if (!supabaseClient) {
                    console.error('❌ Cliente Supabase não inicializado');
                    throw new common_1.BadRequestException('Erro de configuração do servidor');
                }
                console.log('🔐 Processando code com Supabase...');
                console.log('📝 Code a ser processado:', code);
                const { data, error } = yield supabaseClient.auth.exchangeCodeForSession(code);
                console.log('🔍 Resultado do exchangeCodeForSession:');
                console.log('  - Error:', error ? error.message : 'Nenhum erro');
                console.log('  - Data:', data ? 'Presente' : 'Ausente');
                console.log('  - User:', (data === null || data === void 0 ? void 0 : data.user) ? 'Presente' : 'Ausente');
                if (error) {
                    console.error('❌ Erro ao trocar code por sessão:', error);
                    throw new common_1.BadRequestException('Erro ao processar código de autorização');
                }
                if (!data.user) {
                    console.error('❌ Usuário não encontrado na sessão');
                    throw new common_1.BadRequestException('Usuário não encontrado');
                }
                console.log('✅ Usuário obtido do Supabase:', data.user.id);
                console.log('📧 Email:', data.user.email);
                console.log('👤 Nome:', (_a = data.user.user_metadata) === null || _a === void 0 ? void 0 : _a.name);
                console.log('🖼️ Avatar:', (_b = data.user.user_metadata) === null || _b === void 0 ? void 0 : _b.avatar_url);
                const dto = {
                    user: data.user,
                    session: data.session,
                };
                const result = yield this.authService.handleOAuthCallback(dto, inviteToken);
                console.log('✅ Callback do Google processado com sucesso');
                console.log('📤 Resposta enviada:', JSON.stringify(result, null, 2));
                return result;
            }
            catch (error) {
                console.error('❌ Erro no controller do callback do Google:', error);
                console.error('🔍 Stack trace:', error.stack);
                throw error;
            }
        });
    }
    loginWithGoogleNeon(body) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔐 [Controller] Iniciando login com Google via Neon Auth');
            try {
                const result = yield this.authService.loginWithGoogleNeon(body.accessToken);
                console.log('✅ [Controller] Login com Google via Neon Auth bem-sucedido');
                return result;
            }
            catch (error) {
                console.error('❌ [Controller] Erro no login com Google via Neon Auth:', error);
                throw error;
            }
        });
    }
    connectGoogleAccount(user, body) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔗 [Controller] Conectando conta Google ao usuário:', user.id);
            try {
                const result = yield this.authService.connectGoogleAccount(user.id, body.accessToken);
                console.log('✅ [Controller] Conta Google conectada com sucesso');
                return result;
            }
            catch (error) {
                console.error('❌ [Controller] Erro ao conectar conta Google:', error);
                throw error;
            }
        });
    }
    getGoogleAccessToken(user) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔑 [Controller] Obtendo token de acesso do Google para usuário:', user.id);
            try {
                const result = yield this.authService.getGoogleAccessToken(user.id);
                console.log('✅ [Controller] Token de acesso do Google obtido com sucesso');
                return result;
            }
            catch (error) {
                console.error('❌ [Controller] Erro ao obter token de acesso do Google:', error);
                throw error;
            }
        });
    }
};
exports.AuthController = AuthController;
__decorate([
    (0, common_1.Post)('register'),
    (0, swagger_1.ApiOperation)({ summary: 'Registrar um novo usuário' }),
    (0, swagger_1.ApiResponse)({
        status: 201,
        description: 'Usuário registrado com sucesso',
        schema: {
            example: {
                user: {
                    id: 'cuid123',
                    email: 'usuario@exemplo.com',
                    name: 'João Silva',
                    createdAt: '2024-01-01T00:00:00.000Z',
                },
                apiKey: 'wab_1234567890abcdef',
                message: 'Usuário registrado com sucesso',
            },
        },
    }),
    (0, swagger_1.ApiResponse)({ status: 409, description: 'Usuário já existe' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [register_dto_1.RegisterDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "register", null);
__decorate([
    (0, common_1.Post)('login'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Fazer login' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Login realizado com sucesso',
        schema: {
            example: {
                user: {
                    id: 'cuid123',
                    email: 'usuario@exemplo.com',
                    name: 'João Silva',
                },
                token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
                message: 'Login realizado com sucesso',
            },
        },
    }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Credenciais inválidas' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [login_dto_1.LoginDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "login", null);
__decorate([
    (0, common_1.Get)('me'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Obter perfil do usuário atual' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Perfil do usuário',
        schema: {
            example: {
                id: 'cuid123',
                email: 'usuario@exemplo.com',
                name: 'João Silva',
                createdAt: '2024-01-01T00:00:00.000Z',
                apiKeys: [
                    {
                        id: 'key123',
                        name: 'API Key Principal',
                        isActive: true,
                        createdAt: '2024-01-01T00:00:00.000Z',
                    },
                ],
            },
        },
    }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Token inválido' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "getProfile", null);
__decorate([
    (0, common_1.Post)('refresh-api-key'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Renovar API key' }),
    (0, swagger_1.ApiResponse)({
        status: 201,
        description: 'API key renovada com sucesso',
        schema: {
            example: {
                apiKey: 'wab_newkey1234567890abcdef',
                message: 'API Key renovada com sucesso',
            },
        },
    }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Token inválido' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "refreshApiKey", null);
__decorate([
    (0, common_1.Post)('refresh'),
    (0, swagger_1.ApiOperation)({ summary: 'Renovar token de acesso' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Token renovado com sucesso',
        schema: {
            example: {
                access_token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
                refresh_token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
                user: {
                    id: 'cuid123',
                    email: 'usuario@exemplo.com',
                    name: 'João Silva',
                },
            },
        },
    }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Token de refresh inválido' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "refresh", null);
__decorate([
    (0, common_1.Post)('validate-token'),
    (0, swagger_1.ApiOperation)({ summary: 'Validar token de acesso' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Token válido',
        schema: {
            example: {
                valid: true,
                user: {
                    id: 'cuid123',
                    email: 'usuario@exemplo.com',
                    name: 'João Silva',
                },
            },
        },
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Token inválido',
        schema: {
            example: {
                valid: false,
                message: 'Token inválido',
            },
        },
    }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "validateToken", null);
__decorate([
    (0, common_1.Post)('google'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "signInWithGoogle", null);
__decorate([
    (0, common_1.Post)('oauth/callback'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [oauth_callback_dto_1.OAuthCallbackDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "handleOAuthCallback", null);
__decorate([
    (0, common_1.Get)('google/callback'),
    __param(0, (0, common_1.Query)('code')),
    __param(1, (0, common_1.Query)('state')),
    __param(2, (0, common_1.Query)('invite_token')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "handleGoogleCallback", null);
__decorate([
    (0, common_1.Post)('google/neon'),
    (0, swagger_1.ApiOperation)({ summary: 'Login com Google usando Neon Auth' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Login realizado com sucesso',
        schema: {
            example: {
                access_token: 'jwt_token_here',
                refresh_token: 'refresh_token_here',
                user: {
                    id: 'user_id',
                    email: 'user@example.com',
                    name: 'User Name',
                    username: 'username',
                    role: 'SELF_MAKER',
                    completedOnboarding: false,
                    workspaceSelected: {
                        id: 'workspace_id',
                        name: 'My Workspace',
                    },
                },
            },
        },
    }),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "loginWithGoogleNeon", null);
__decorate([
    (0, common_1.Post)('google/connect'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Conectar conta Google ao usuário atual' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Conta Google conectada com sucesso',
        schema: {
            example: {
                success: true,
                account: {
                    id: 'account_id',
                    provider: 'google',
                    connectedAt: '2024-01-01T00:00:00.000Z',
                },
            },
        },
    }),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "connectGoogleAccount", null);
__decorate([
    (0, common_1.Get)('google/token'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Obter token de acesso do Google para o usuário' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Token de acesso obtido com sucesso',
        schema: {
            example: {
                accessToken: 'google_access_token',
                expiresAt: '2024-01-01T00:00:00.000Z',
                scopes: ['https://www.googleapis.com/auth/userinfo.email'],
            },
        },
    }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "getGoogleAccessToken", null);
exports.AuthController = AuthController = __decorate([
    (0, swagger_1.ApiTags)('Authentication'),
    (0, common_1.Controller)('auth'),
    __metadata("design:paramtypes", [auth_service_1.AuthService,
        supabase_service_1.SupabaseService])
], AuthController);
//# sourceMappingURL=auth.controller.js.map