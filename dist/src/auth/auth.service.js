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
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const jwt_1 = require("@nestjs/jwt");
const generic_prisma_repository_1 = require("../repositories/prisma/generic-prisma-repository");
const supabase_service_1 = require("../supabase/supabase.service");
const uuid_1 = require("uuid");
const prisma_service_1 = require("../prisma/prisma.service");
const billing_service_1 = require("../api/billing/billing.service");
const neon_auth_service_1 = require("./neon-auth.service");
let AuthService = class AuthService {
    constructor(configService, prisma, jwtService, profileRepository, supabaseService, billingService, neonAuthService) {
        this.configService = configService;
        this.prisma = prisma;
        this.jwtService = jwtService;
        this.profileRepository = profileRepository;
        this.supabaseService = supabaseService;
        this.billingService = billingService;
        this.neonAuthService = neonAuthService;
    }
    register(dto) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('📝 [Auth] Iniciando registro via Supabase:', dto.email);
            const existing = yield this.profileRepository.exists({ email: dto.email });
            if (existing)
                throw new common_1.BadRequestException('Email já cadastrado');
            try {
                const { data: supabaseData, error: supabaseError } = yield this.supabaseService.signUp(dto.email, dto.password);
                if (supabaseError) {
                    console.error('❌ [Auth] Erro no Supabase:', supabaseError);
                    throw new common_1.BadRequestException(`Erro ao criar conta: ${supabaseError.message}`);
                }
                if (!supabaseData.user) {
                    throw new common_1.BadRequestException('Falha ao criar usuário no Supabase');
                }
                console.log('✅ [Auth] Usuário criado no Supabase:', supabaseData.user.id);
                let username = this.profileRepository.makeSlug(dto.name || '');
                const existingBySlug = yield this.profileRepository.findByUsername(username);
                if (existingBySlug) {
                    username = this.profileRepository.makeSlug(dto.name || '');
                }
                const profileData = {
                    id: supabaseData.user.id,
                    username: username,
                    name: dto.name || '',
                    email: dto.email,
                    emailConfirmed: supabaseData.user.email_confirmed_at ? true : false,
                };
                console.log('🏗️ [Auth] Criando usuário e workspace em transação...');
                const workspaceSlug = this.profileRepository.makeSlug(`${dto.name || 'Meu'} Workspace`);
                const workspaceUuid = (0, uuid_1.v4)();
                const result = yield this.prisma.$transaction((tx) => __awaiter(this, void 0, void 0, function* () {
                    const user = yield tx.profile.create({
                        data: profileData,
                    });
                    console.log('✅ [Auth] Profile criado:', user.id);
                    const workspace = yield tx.workspace.create({
                        data: {
                            name: `${dto.name || 'Meu'} Workspace`,
                            description: 'Workspace padrão criado automaticamente',
                            slug: workspaceSlug,
                            is_default: true,
                            settings: { theme: 'light', features: ['ai', 'automation'] },
                            createdById: user.id,
                        },
                    });
                    console.log('✅ [Auth] Workspace criado:', workspace.id);
                    const workspaceMember = yield tx.workspaceMember.create({
                        data: {
                            profileId: user.id,
                            workspaceId: workspace.id,
                            role: 'ADMIN',
                            status: 'ACTIVE',
                        },
                    });
                    console.log('✅ [Auth] WorkspaceMember criado:', workspaceMember.id);
                    const updatedUser = yield tx.profile.update({
                        where: { id: user.id },
                        data: { workspaceSelectedId: workspace.id },
                    });
                    console.log('✅ [Auth] Profile atualizado com workspace selecionado');
                    return { user: updatedUser, workspace, workspaceMember };
                }));
                const { user, workspace } = result;
                console.log('✅ [Auth] Transação concluída com sucesso');
                console.log('👤 [Auth] Usuário:', user.id);
                console.log('🏢 [Auth] Workspace:', workspace.id);
                console.log('🔗 [Auth] WorkspaceMember criado');
                console.log('🆓 [Auth] Criando assinatura gratuita...');
                try {
                    yield this.billingService.createFreeSubscription(workspace.id);
                    console.log('✅ [Auth] Assinatura gratuita criada com sucesso');
                }
                catch (billingError) {
                    console.error('⚠️ [Auth] Erro ao criar assinatura gratuita:', billingError.message);
                    console.log('💡 Usuário será criado sem assinatura, mas pode criar manualmente depois');
                }
                const token = this.jwtService.sign({
                    sub: user.id,
                    role: user.role,
                    completedOnboarding: user.completedOnboarding,
                });
                console.log('✅ [Auth] Usuário criado localmente:', user.email);
                const userWithWorkspace = yield this.prisma.profile.findUnique({
                    where: { id: user.id },
                    include: {
                        workspaceSelected: true,
                    },
                });
                return {
                    access_token: token,
                    user: userWithWorkspace,
                    message: supabaseData.user.email_confirmed_at
                        ? 'Usuário criado com sucesso!'
                        : 'Usuário criado! Verifique seu email para confirmar a conta.',
                };
            }
            catch (error) {
                console.error('❌ [Auth] Erro no registro:', error);
                if (error instanceof common_1.BadRequestException) {
                    throw error;
                }
                throw new common_1.BadRequestException('Erro interno no registro');
            }
        });
    }
    login(dto) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b;
            console.log('🔐 [Auth] Tentativa de login:', dto.email);
            try {
                const isHealthy = yield this.prisma.healthCheck();
                if (!isHealthy) {
                    console.error('❌ [Auth] Problema de conexão com o banco de dados');
                    throw new common_1.UnauthorizedException('Erro interno do servidor. Tente novamente.');
                }
                const { data, error } = yield this.supabaseService.signIn(dto.email, dto.password);
                console.log('📊 [Auth] Resposta do Supabase:', {
                    hasUser: !!data.user,
                    hasError: !!error,
                    errorMessage: error === null || error === void 0 ? void 0 : error.message,
                });
                if (!((_a = data.user) === null || _a === void 0 ? void 0 : _a.email_confirmed_at) &&
                    (error === null || error === void 0 ? void 0 : error.message) !== 'Invalid login credentials')
                    throw new common_1.UnauthorizedException('Email não confirmado');
                if (error || !data.user)
                    throw new common_1.UnauthorizedException('Credenciais inválidas');
                console.log('🔍 [Auth] Buscando usuário no banco local:', data.user.id);
                const user = yield this.prisma.profile.findUnique({
                    where: { id: data.user.id },
                    include: {
                        workspaceSelected: true,
                    },
                });
                console.log('👤 [Auth] Usuário encontrado:', user === null || user === void 0 ? void 0 : user.id, user === null || user === void 0 ? void 0 : user.email);
                if (!user)
                    throw new common_1.UnauthorizedException('Credenciais inválidas');
                const accessToken = this.jwtService.sign({
                    sub: user.id,
                    role: user.role,
                    completedOnboarding: user.completedOnboarding,
                }, { expiresIn: '7d' });
                const refreshToken = this.jwtService.sign({
                    sub: user.id,
                    type: 'refresh',
                }, { expiresIn: '7d' });
                console.log('✅ [Auth] Login bem-sucedido:', user.email);
                return {
                    access_token: accessToken,
                    refresh_token: refreshToken,
                    user: Object.assign(Object.assign({}, user), { workspaceSelected: user.workspaceSelected }),
                };
            }
            catch (error) {
                console.error('❌ [Auth] Erro no login:', error);
                if (error instanceof common_1.UnauthorizedException) {
                    throw error;
                }
                if (error.code === 'P2024' ||
                    ((_b = error.message) === null || _b === void 0 ? void 0 : _b.includes('connection pool'))) {
                    console.error('🔌 [Auth] Erro de conexão com o banco:', error.message);
                    throw new common_1.UnauthorizedException('Erro interno do servidor. Tente novamente em alguns segundos.');
                }
                throw new common_1.UnauthorizedException('Erro interno do servidor');
            }
        });
    }
    signInWithGoogle(inviteToken) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔐 Iniciando processo de login com Google...');
            console.log('🔍 Configurações do Supabase...');
            console.log('🎯 Token do convite:', inviteToken || 'Nenhum');
            try {
                const supabaseUrl = this.configService.get('SUPABASE_URL');
                const supabaseAnonKey = this.configService.get('SUPABASE_ANON_KEY');
                console.log('🌐 Supabase URL:', supabaseUrl);
                console.log('🔑 Supabase Anon Key:', supabaseAnonKey ? 'Configurado' : 'Não configurado');
                if (!supabaseUrl || !supabaseAnonKey) {
                    console.error('❌ Configurações do Supabase não encontradas');
                    throw new common_1.BadRequestException('Configurações do Supabase não encontradas');
                }
                console.log('✅ Configurações do Supabase verificadas');
                const frontendUrl = this.configService.get('FRONTEND_URL') ||
                    process.env.FRONTEND_URL ||
                    'http://localhost:3002';
                const nodeEnv = this.configService.get('NODE_ENV') || 'development';
                const redirectUrl = nodeEnv === 'development'
                    ? 'http://localhost:3002/auth/callback'
                    : `${frontendUrl}/auth/callback`;
                console.log('🌐 Frontend URL:', frontendUrl);
                console.log('🌍 Ambiente:', nodeEnv);
                console.log('🌐 URL de redirecionamento configurada:', redirectUrl);
                console.log('🔗 Iniciando OAuth com Google...');
                const queryParams = {
                    access_type: 'offline',
                    prompt: 'consent',
                };
                if (inviteToken) {
                    queryParams.invite_token = inviteToken;
                }
                console.log('🔐 Query params do OAuth:', queryParams);
                const { data, error } = yield this.supabaseService
                    .getClient()
                    .auth.signInWithOAuth({
                    provider: 'google',
                    options: {
                        redirectTo: redirectUrl,
                        queryParams: queryParams,
                    },
                });
                console.log('🔍 Resposta do Supabase OAuth:', JSON.stringify({ data, error }, null, 2));
                if (error) {
                    console.error('❌ Erro no login com Google:', error.message);
                    console.error('🔍 Detalhes do erro:', error);
                    if (error.message.includes('OAuth') ||
                        error.message.includes('provider')) {
                        console.error('⚠️ Possível problema de configuração do Google OAuth no Supabase');
                        console.error('📝 Verifique se o Google OAuth está configurado no painel do Supabase');
                    }
                    throw new common_1.BadRequestException(error.message);
                }
                if (!data.url) {
                    console.error('❌ URL de redirecionamento não gerada');
                    throw new common_1.BadRequestException('URL de redirecionamento não gerada');
                }
                console.log('✅ URL de redirecionamento do Google gerada com sucesso!');
                console.log('🌐 URL:', data.url);
                const response = {
                    url: data.url,
                };
                console.log('📤 Resposta do login com Google:', JSON.stringify(response, null, 2));
                return response;
            }
            catch (error) {
                console.error('💥 Erro inesperado no login com Google:', error);
                console.error('🔍 Stack trace:', error.stack);
                if (error instanceof common_1.BadRequestException) {
                    throw error;
                }
                throw new common_1.BadRequestException('Erro interno no servidor durante login com Google');
            }
        });
    }
    handleOAuthCallback(dto, inviteToken) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l;
            console.log('🔄 Processando callback do OAuth...');
            console.log('🆔 User ID:', dto.user.id);
            console.log('📧 Email:', dto.user.email);
            console.log('👤 Nome:', (_a = dto.user.user_metadata) === null || _a === void 0 ? void 0 : _a.name);
            console.log('🎯 Token do convite:', inviteToken || 'Nenhum');
            console.log('🔍 Dados completos do usuário:', JSON.stringify(dto.user, null, 2));
            try {
                console.log('🔍 Verificando se usuário existe no banco...');
                let user = yield this.prisma.profile.findUnique({
                    where: { id: dto.user.id },
                });
                console.log('🔍 Resultado da busca por ID:', user ? 'Encontrado' : 'Não encontrado');
                if (!user) {
                    console.log('🔍 Verificando se existe por email (migração)...');
                    user = yield this.prisma.profile.findUnique({
                        where: { email: dto.user.email },
                    });
                    console.log('🔍 Resultado da busca por email:', user ? 'Encontrado' : 'Não encontrado');
                    if (user) {
                        console.log('🔄 Atualizando ID do usuário existente...');
                        console.log('🆔 ID antigo:', user.id);
                        console.log('🆔 ID novo:', dto.user.id);
                        user = yield this.prisma.profile.update({
                            where: { id: user.id },
                            data: { id: dto.user.id },
                        });
                        console.log('✅ ID atualizado com sucesso');
                    }
                }
                if (!user) {
                    console.log('🆕 Criando novo usuário via OAuth...');
                    let username = this.profileRepository.makeSlug(((_b = dto.user.user_metadata) === null || _b === void 0 ? void 0 : _b.name) || dto.user.email);
                    console.log('🔗 username gerado:', username);
                    const existingBySlug = yield this.prisma.profile.findUnique({
                        where: { username },
                    });
                    if (existingBySlug) {
                        console.log('⚠️ Slug já existe, gerando novo...');
                        username = this.profileRepository.makeSlug(`${((_c = dto.user.user_metadata) === null || _c === void 0 ? void 0 : _c.name) || dto.user.email}-${Date.now()}`);
                        console.log('🔗 Novo slug:', username);
                    }
                    console.log('📝 Dados para criação:', {
                        id: dto.user.id,
                        name: ((_d = dto.user.user_metadata) === null || _d === void 0 ? void 0 : _d.name) || dto.user.email,
                        email: dto.user.email,
                        username,
                        profilePicture: ((_e = dto.user.user_metadata) === null || _e === void 0 ? void 0 : _e.avatar_url) || null,
                        displayName: ((_f = dto.user.user_metadata) === null || _f === void 0 ? void 0 : _f.name) || dto.user.email,
                        role: 'SELF_MAKER',
                        completedOnboarding: false,
                        emailConfirmed: true,
                    });
                    console.log('🏗️ [Auth] Criando profile e workspace via OAuth em transação...');
                    const workspaceSlug = this.profileRepository.makeSlug(`${((_g = dto.user.user_metadata) === null || _g === void 0 ? void 0 : _g.name) || dto.user.email || 'Meu'} Workspace`);
                    const workspaceUuid = (0, uuid_1.v4)();
                    try {
                        const result = yield this.prisma.$transaction((tx) => __awaiter(this, void 0, void 0, function* () {
                            var _a, _b, _c;
                            console.log('🔄 [Auth] Iniciando transação...');
                            const newUser = yield tx.profile.create({
                                data: {
                                    id: dto.user.id,
                                    name: ((_a = dto.user.user_metadata) === null || _a === void 0 ? void 0 : _a.name) || dto.user.email,
                                    email: dto.user.email,
                                    username,
                                    profilePicture: ((_b = dto.user.user_metadata) === null || _b === void 0 ? void 0 : _b.avatar_url) || null,
                                    displayName: ((_c = dto.user.user_metadata) === null || _c === void 0 ? void 0 : _c.name) || dto.user.email,
                                    role: 'VIEWER',
                                    completedOnboarding: false,
                                    emailConfirmed: true,
                                },
                            });
                            console.log('✅ [Auth] Profile OAuth criado:', newUser.id);
                            const workspace = yield tx.workspace.create({
                                data: {
                                    name: `${newUser.name || 'Meu'} Workspace`,
                                    description: 'Workspace padrão criado automaticamente',
                                    slug: workspaceSlug,
                                    is_default: true,
                                    settings: { theme: 'light', features: ['ai', 'automation'] },
                                    createdById: newUser.id,
                                },
                            });
                            console.log('✅ [Auth] Workspace OAuth criado:', workspace.id);
                            console.log('🔗 [Auth] Tentando criar WorkspaceMember...');
                            console.log('📋 Dados do WorkspaceMember:', {
                                profileId: newUser.id,
                                workspaceId: workspace.id,
                                role: 'ADMIN',
                                status: 'ACTIVE',
                            });
                            let workspaceMember;
                            try {
                                workspaceMember = yield tx.workspaceMember.create({
                                    data: {
                                        profileId: newUser.id,
                                        workspaceId: workspace.id,
                                        role: 'ADMIN',
                                        status: 'ACTIVE',
                                    },
                                });
                                console.log('✅ [Auth] WorkspaceMember OAuth criado com sucesso:', workspaceMember.id);
                            }
                            catch (workspaceMemberError) {
                                console.error('❌ [Auth] Erro ao criar WorkspaceMember:', workspaceMemberError);
                                console.error('🔍 Detalhes do erro:', {
                                    message: workspaceMemberError.message,
                                    code: workspaceMemberError.code,
                                    meta: workspaceMemberError.meta,
                                });
                                throw workspaceMemberError;
                            }
                            const updatedUser = yield tx.profile.update({
                                where: { id: newUser.id },
                                data: { workspaceSelectedId: workspace.id },
                            });
                            console.log('✅ [Auth] Profile OAuth atualizado com workspace selecionado');
                            return { user: updatedUser, workspace, workspaceMember };
                        }));
                        user = result.user;
                        console.log('✅ [Auth] Transação OAuth concluída com sucesso');
                        console.log('👤 [Auth] Usuário OAuth:', user.id);
                        console.log('🏢 [Auth] Workspace OAuth:', result.workspace.id);
                        console.log('🔗 [Auth] WorkspaceMember OAuth criado:', result.workspaceMember.id);
                        const verificationMember = yield this.prisma.workspaceMember.findFirst({
                            where: {
                                profileId: user.id,
                                workspaceId: result.workspace.id,
                            },
                        });
                        if (verificationMember) {
                            console.log('✅ [Auth] Verificação: WorkspaceMember encontrado no banco:', verificationMember.id);
                        }
                        else {
                            console.error('❌ [Auth] Verificação: WorkspaceMember NÃO encontrado no banco!');
                        }
                        console.log('✅ Usuário criado com sucesso!');
                        console.log('🆔 Profile ID:', user.id);
                        console.log('👤 Nome:', user.name);
                        console.log('🔗 Slug:', user.username);
                        console.log('📧 Email:', user.email);
                        console.log('✅ Email confirmado:', user.emailConfirmed);
                        console.log('🆓 [Auth] Criando assinatura gratuita para usuário OAuth...');
                        try {
                            yield this.billingService.createFreeSubscription(result.workspace.id);
                            console.log('✅ [Auth] Assinatura gratuita criada com sucesso para usuário OAuth');
                        }
                        catch (billingError) {
                            console.error('⚠️ [Auth] Erro ao criar assinatura gratuita para usuário OAuth:', billingError.message);
                            console.log('💡 Usuário OAuth será criado sem assinatura, mas pode criar manualmente depois');
                        }
                    }
                    catch (transactionError) {
                        console.error('❌ [Auth] Erro na transação OAuth:', transactionError);
                        console.error('🔍 Stack trace:', transactionError.stack);
                        throw transactionError;
                    }
                }
                else {
                    console.log('✅ Usuário já existe, atualizando dados...');
                    console.log('👤 Nome atual:', user.name);
                    console.log('👤 Nome novo:', ((_h = dto.user.user_metadata) === null || _h === void 0 ? void 0 : _h.name) || user.name);
                    user = yield this.prisma.profile.update({
                        where: { id: user.id },
                        data: {
                            name: ((_j = dto.user.user_metadata) === null || _j === void 0 ? void 0 : _j.name) || user.name,
                            email: dto.user.email,
                            profilePicture: ((_k = dto.user.user_metadata) === null || _k === void 0 ? void 0 : _k.avatar_url) || user.profilePicture,
                            displayName: ((_l = dto.user.user_metadata) === null || _l === void 0 ? void 0 : _l.name) || user.displayName,
                            updatedAt: new Date(),
                        },
                    });
                    console.log('✅ Usuário atualizado com sucesso!');
                    console.log('👤 Nome atualizado:', user.name);
                    console.log('🖼️ Avatar atualizado:', user.profilePicture);
                }
                console.log('🎫 Gerando tokens JWT...');
                const payload = {
                    sub: user.id,
                    email: user.email,
                    name: user.name,
                    role: user.role,
                    completedOnboarding: user.completedOnboarding,
                };
                console.log('📝 Payload JWT:', payload);
                const accessToken = this.jwtService.sign(payload);
                const refreshToken = this.jwtService.sign(payload, { expiresIn: '7d' });
                console.log('🎫 Tokens JWT gerados com sucesso');
                const userWithWorkspace = yield this.prisma.profile.findUnique({
                    where: { id: user.id },
                    include: {
                        workspaceSelected: true,
                    },
                });
                const response = {
                    access_token: accessToken,
                    refresh_token: refreshToken,
                    user: Object.assign(Object.assign({}, userWithWorkspace), { slug: user.username }),
                    invite_token: inviteToken,
                };
                console.log('📤 Resposta final:', JSON.stringify(response, null, 2));
                return response;
            }
            catch (error) {
                console.error('❌ Erro ao processar callback do OAuth:', error);
                console.error('🔍 Stack trace:', error.stack);
                console.error('🔍 Tipo do erro:', error.constructor.name);
                console.error('🔍 Mensagem do erro:', error.message);
                throw new common_1.BadRequestException('Erro ao processar autenticação OAuth');
            }
        });
    }
    getProfile(userId) {
        return __awaiter(this, void 0, void 0, function* () {
            const apiKeys = yield this.prisma.apiKey.findMany({
                where: { workspaceId: userId },
                select: {
                    id: true,
                    name: true,
                    isActive: true,
                    createdAt: true,
                },
            });
            return apiKeys;
        });
    }
    createApiKey(userId, createApiKeyDto) {
        return __awaiter(this, void 0, void 0, function* () {
            const { name } = createApiKeyDto;
            const key = `wab_${(0, uuid_1.v4)().replace(/-/g, '')}`;
            const apiKey = yield this.prisma.apiKey.create({
                data: {
                    key,
                    name,
                    workspaceId: userId,
                    updatedAt: new Date(),
                },
                select: {
                    id: true,
                    key: true,
                    name: true,
                    isActive: true,
                    createdAt: true,
                },
            });
            return apiKey;
        });
    }
    refreshApiKey(userId) {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.prisma.apiKey.updateMany({
                where: { workspaceId: userId },
                data: { isActive: false },
            });
            const newApiKey = yield this.createApiKey(userId, {
                name: 'API Key Renovada',
            });
            return {
                apiKey: newApiKey.key,
                message: 'API Key renovada com sucesso',
            };
        });
    }
    validateToken(token) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('🔍 [Auth] Validando token...');
                const payload = yield this.jwtService.verifyAsync(token, {
                    secret: this.configService.get('JWT_SECRET') || 'default-secret-key',
                });
                console.log('✅ [Auth] Token válido, buscando usuário:', payload.sub);
                const user = yield this.prisma.profile.findUnique({
                    where: { id: payload.sub },
                    select: {
                        id: true,
                        email: true,
                        name: true,
                        role: true,
                        completedOnboarding: true,
                        createdAt: true,
                    },
                });
                if (!user) {
                    console.log('❌ [Auth] Usuário não encontrado:', payload.sub);
                    throw new common_1.UnauthorizedException('Usuário não encontrado');
                }
                console.log('✅ [Auth] Usuário validado:', user.email);
                return user;
            }
            catch (error) {
                console.log('⚠️ [Auth] Token inválido ou expirado:', error.message);
                throw new common_1.UnauthorizedException('Token inválido');
            }
        });
    }
    refreshToken(refreshToken) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('🔄 [Auth] Tentativa de refresh token');
                const payload = this.jwtService.verify(refreshToken);
                if (payload.type !== 'refresh') {
                    throw new common_1.UnauthorizedException('Token inválido');
                }
                const user = yield this.prisma.profile.findUnique({
                    where: { id: payload.sub },
                });
                if (!user) {
                    throw new common_1.UnauthorizedException('Usuário não encontrado');
                }
                const newAccessToken = this.jwtService.sign({
                    sub: user.id,
                    role: user.role,
                    completedOnboarding: user.completedOnboarding,
                }, { expiresIn: '7d' });
                const newRefreshToken = this.jwtService.sign({
                    sub: user.id,
                    type: 'refresh',
                }, { expiresIn: '7d' });
                console.log('✅ [Auth] Token renovado com sucesso para:', user.email);
                return {
                    access_token: newAccessToken,
                    refresh_token: newRefreshToken,
                    user,
                };
            }
            catch (error) {
                console.error('❌ [Auth] Erro ao renovar token:', error);
                throw new common_1.UnauthorizedException('Token de refresh inválido');
            }
        });
    }
    validateApiKey(apiKey) {
        return __awaiter(this, void 0, void 0, function* () {
            const key = yield this.prisma.apiKey.findUnique({
                where: { key: apiKey },
                include: {
                    workspace: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                },
            });
            if (!key || !key.isActive) {
                return null;
            }
            return key.workspace;
        });
    }
    validateUser(payload) {
        return __awaiter(this, void 0, void 0, function* () {
            const user = yield this.prisma.profile.findUnique({
                where: { id: payload.sub },
                select: {
                    id: true,
                    email: true,
                    name: true,
                },
            });
            return user;
        });
    }
    loginWithGoogleNeon(accessToken) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔐 [Auth] Iniciando login com Google via Neon Auth');
            try {
                const tokenResult = yield this.neonAuthService.verifyToken(accessToken);
                const userId = tokenResult.userId;
                console.log('✅ [Auth] Token válido para usuário:', userId);
                const neonUser = yield this.neonAuthService.getUserById(userId);
                if (!neonUser) {
                    throw new common_1.UnauthorizedException('Usuário não encontrado no Neon Auth');
                }
                console.log('👤 [Auth] Usuário encontrado no Neon Auth:', neonUser.email);
                let user = yield this.prisma.profile.findUnique({
                    where: { id: userId },
                    include: {
                        workspaceSelected: true,
                    },
                });
                if (!user) {
                    console.log('🆕 [Auth] Criando novo usuário no banco local...');
                    let username = this.profileRepository.makeSlug(neonUser.displayName || neonUser.email);
                    const existingBySlug = yield this.prisma.profile.findUnique({
                        where: { username },
                    });
                    if (existingBySlug) {
                        username = this.profileRepository.makeSlug(`${neonUser.displayName || neonUser.email}-${Date.now()}`);
                    }
                    const workspaceSlug = this.profileRepository.makeSlug(`${neonUser.displayName || neonUser.email || 'Meu'} Workspace`);
                    const workspaceUuid = (0, uuid_1.v4)();
                    const result = yield this.prisma.$transaction((tx) => __awaiter(this, void 0, void 0, function* () {
                        const newUser = yield tx.profile.create({
                            data: {
                                id: userId,
                                username,
                                name: neonUser.displayName || neonUser.email,
                                email: neonUser.email,
                                emailConfirmed: neonUser.emailVerified,
                                profilePicture: null,
                                displayName: neonUser.displayName || neonUser.email,
                                role: 'SELF_MAKER',
                                completedOnboarding: false,
                            },
                        });
                        const workspace = yield tx.workspace.create({
                            data: {
                                name: `${neonUser.displayName || neonUser.email || 'Meu'} Workspace`,
                                description: 'Workspace padrão criado automaticamente',
                                slug: workspaceSlug,
                                is_default: true,
                                settings: { theme: 'light', features: ['ai', 'automation'] },
                                createdById: newUser.id,
                            },
                        });
                        yield tx.workspaceMember.create({
                            data: {
                                workspaceId: workspace.id,
                                profileId: newUser.id,
                                role: 'ADMIN',
                            },
                        });
                        yield tx.profile.update({
                            where: { id: newUser.id },
                            data: { workspaceSelectedId: workspace.id },
                        });
                        return { user: newUser, workspace };
                    }));
                    user = yield this.prisma.profile.findUnique({
                        where: { id: result.user.id },
                        include: {
                            workspaceSelected: true,
                        },
                    });
                    console.log('✅ [Auth] Usuário criado com sucesso:', user === null || user === void 0 ? void 0 : user.id);
                }
                else {
                    console.log('✅ [Auth] Usuário existente encontrado:', user.id);
                }
                if (!user) {
                    throw new common_1.UnauthorizedException('Erro ao criar ou encontrar usuário');
                }
                const accessTokenJwt = this.jwtService.sign({
                    sub: user.id,
                    role: user.role,
                    completedOnboarding: user.completedOnboarding,
                }, { expiresIn: '7d' });
                const refreshToken = this.jwtService.sign({
                    sub: user.id,
                    type: 'refresh',
                }, { expiresIn: '7d' });
                console.log('✅ [Auth] Login com Google via Neon Auth bem-sucedido:', user.email);
                return {
                    access_token: accessTokenJwt,
                    refresh_token: refreshToken,
                    user: {
                        id: user.id,
                        email: user.email,
                        name: user.name,
                        username: user.username,
                        role: user.role,
                        completedOnboarding: user.completedOnboarding,
                        workspaceSelected: user.workspaceSelected,
                    },
                };
            }
            catch (error) {
                console.error('❌ [Auth] Erro no login com Google via Neon Auth:', error);
                throw new common_1.UnauthorizedException('Erro ao fazer login com Google');
            }
        });
    }
    connectGoogleAccount(userId, accessToken) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔗 [Auth] Conectando conta Google ao usuário:', userId);
            try {
                const user = yield this.prisma.profile.findUnique({
                    where: { id: userId },
                });
                if (!user) {
                    throw new common_1.NotFoundException('Usuário não encontrado');
                }
                const tokenResult = yield this.neonAuthService.verifyToken(accessToken);
                if (tokenResult.userId !== userId) {
                    throw new common_1.UnauthorizedException('Token não corresponde ao usuário');
                }
                const connectedAccount = yield this.neonAuthService.getConnectedAccount(userId, 'google');
                if (!connectedAccount) {
                    throw new common_1.BadRequestException('Conta Google não encontrada');
                }
                console.log('✅ [Auth] Conta Google conectada com sucesso');
                return {
                    success: true,
                    account: {
                        id: connectedAccount.id,
                        provider: connectedAccount.provider,
                        connectedAt: connectedAccount.createdAt,
                    },
                };
            }
            catch (error) {
                console.error('❌ [Auth] Erro ao conectar conta Google:', error);
                throw error;
            }
        });
    }
    getGoogleAccessToken(userId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔑 [Auth] Obtendo token de acesso do Google para usuário:', userId);
            try {
                const accessToken = yield this.neonAuthService.getAccessToken(userId, 'google');
                console.log('✅ [Auth] Token de acesso do Google obtido com sucesso');
                return {
                    accessToken: accessToken.accessToken,
                    expiresAt: accessToken.expiresAt,
                    scopes: accessToken.scopes,
                };
            }
            catch (error) {
                console.error('❌ [Auth] Erro ao obter token de acesso do Google:', error);
                throw new common_1.UnauthorizedException('Não foi possível obter token de acesso do Google');
            }
        });
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        prisma_service_1.PrismaService,
        jwt_1.JwtService,
        generic_prisma_repository_1.GenericPrismaRepository,
        supabase_service_1.SupabaseService,
        billing_service_1.BillingService,
        neon_auth_service_1.NeonAuthService])
], AuthService);
//# sourceMappingURL=auth.service.js.map