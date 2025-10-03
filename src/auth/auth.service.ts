import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Prisma, Profile } from '@prisma/client';
import { GenericPrismaRepository } from 'src/repositories/prisma/generic-prisma-repository';
import { SupabaseService } from 'src/supabase/supabase.service';
import { v4 as uuidv4 } from 'uuid';
import { PrismaService } from '../prisma/prisma.service';
import { BillingService } from '../api/billing/billing.service';
import { NeonAuthService } from './neon-auth.service';
import { CreateApiKeyDto } from './dto/create-api-key.dto';
import { LoginDto } from './dto/login.dto';
import { OAuthCallbackDto } from './dto/oauth-callback.dto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(
    private configService: ConfigService,
    private prisma: PrismaService,
    private jwtService: JwtService,
    private profileRepository: GenericPrismaRepository<Profile, 'Profile'>,
    private supabaseService: SupabaseService,
    private billingService: BillingService,
    private neonAuthService: NeonAuthService,
  ) {}

  async register(dto: RegisterDto) {
    console.log('📝 [Auth] Iniciando registro via Supabase:', dto.email);

    // Verificar se usuário já existe no banco local
    const existing = await this.profileRepository.exists({ email: dto.email });
    if (existing) throw new BadRequestException('Email já cadastrado');

    try {
      // 1. Criar usuário no Supabase Auth
      const { data: supabaseData, error: supabaseError } =
        await this.supabaseService.signUp(dto.email, dto.password);

      if (supabaseError) {
        console.error('❌ [Auth] Erro no Supabase:', supabaseError);
        throw new BadRequestException(
          `Erro ao criar conta: ${supabaseError.message}`,
        );
      }

      if (!supabaseData.user) {
        throw new BadRequestException('Falha ao criar usuário no Supabase');
      }

      console.log(
        '✅ [Auth] Usuário criado no Supabase:',
        supabaseData.user.id,
      );

      // 2. Preparar dados do usuário para o banco local
      let username = this.profileRepository.makeSlug(dto.name || '');

      const existingBySlug =
        await this.profileRepository.findByUsername(username);
      if (existingBySlug) {
        username = this.profileRepository.makeSlug(dto.name || '');
      }

      const profileData: Prisma.ProfileCreateInput = {
        id: supabaseData.user.id, // Usar o ID do Supabase
        username: username,
        name: dto.name || '',
        email: dto.email,
        emailConfirmed: supabaseData.user.email_confirmed_at ? true : false,
      };

      // 3. Criar usuário e workspace em uma transação
      console.log('🏗️ [Auth] Criando usuário e workspace em transação...');

      const workspaceSlug = this.profileRepository.makeSlug(
        `${dto.name || 'Meu'} Workspace`,
      );
      const workspaceUuid = uuidv4();

      const result = await this.prisma.$transaction(async (tx) => {
        // Criar o profile
        const user = await tx.profile.create({
          data: profileData,
        });

        console.log('✅ [Auth] Profile criado:', user.id);

        // Criar o workspace
        const workspace = await tx.workspace.create({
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

        // Criar o WorkspaceMember
        const workspaceMember = await tx.workspaceMember.create({
          data: {
            profileId: user.id,
            workspaceId: workspace.id,
            role: 'ADMIN',
            status: 'ACTIVE',
          },
        });

        console.log('✅ [Auth] WorkspaceMember criado:', workspaceMember.id);

        // Atualizar profile com workspace selecionado
        const updatedUser = await tx.profile.update({
          where: { id: user.id },
          data: { workspaceSelectedId: workspace.id },
        });

        console.log('✅ [Auth] Profile atualizado com workspace selecionado');

        return { user: updatedUser, workspace, workspaceMember };
      });

      const { user, workspace } = result;
      console.log('✅ [Auth] Transação concluída com sucesso');
      console.log('👤 [Auth] Usuário:', user.id);
      console.log('🏢 [Auth] Workspace:', workspace.id);
      console.log('🔗 [Auth] WorkspaceMember criado');

      // 4. Criar assinatura gratuita para o novo usuário
      console.log('🆓 [Auth] Criando assinatura gratuita...');
      try {
        await this.billingService.createFreeSubscription(workspace.id);
        console.log('✅ [Auth] Assinatura gratuita criada com sucesso');
      } catch (billingError) {
        console.error(
          '⚠️ [Auth] Erro ao criar assinatura gratuita:',
          billingError.message,
        );
        console.log(
          '💡 Usuário será criado sem assinatura, mas pode criar manualmente depois',
        );
        // Não falhar o registro por causa do erro de billing
      }

      // 5. Gerar token JWT
      const token = this.jwtService.sign({
        sub: user.id,
        role: user.role,
        completedOnboarding: user.completedOnboarding,
      });
      console.log('✅ [Auth] Usuário criado localmente:', user.email);

      // Buscar usuário com workspace selecionado
      const userWithWorkspace = await this.prisma.profile.findUnique({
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
    } catch (error) {
      console.error('❌ [Auth] Erro no registro:', error);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException('Erro interno no registro');
    }
  }

  async login(dto: LoginDto) {
    console.log('🔐 [Auth] Tentativa de login:', dto.email);

    try {
      // Verificar saúde da conexão com o banco
      const isHealthy = await this.prisma.healthCheck();
      if (!isHealthy) {
        console.error('❌ [Auth] Problema de conexão com o banco de dados');
        throw new UnauthorizedException(
          'Erro interno do servidor. Tente novamente.',
        );
      }

      const { data, error } = await this.supabaseService.signIn(
        dto.email,
        dto.password,
      );

      console.log('📊 [Auth] Resposta do Supabase:', {
        hasUser: !!data.user,
        hasError: !!error,
        errorMessage: error?.message,
      });

      if (
        !data.user?.email_confirmed_at &&
        error?.message !== 'Invalid login credentials'
      )
        throw new UnauthorizedException('Email não confirmado');

      if (error || !data.user)
        throw new UnauthorizedException('Credenciais inválidas');

      console.log('🔍 [Auth] Buscando usuário no banco local:', data.user.id);

      const user = await this.prisma.profile.findUnique({
        where: { id: data.user.id },
        include: {
          workspaceSelected: true,
        },
      });

      console.log('👤 [Auth] Usuário encontrado:', user?.id, user?.email);
      if (!user) throw new UnauthorizedException('Credenciais inválidas');

      const accessToken = this.jwtService.sign(
        {
          sub: user.id,
          role: user.role,
          completedOnboarding: user.completedOnboarding,
        },
        { expiresIn: '7d' },
      );

      const refreshToken = this.jwtService.sign(
        {
          sub: user.id,
          type: 'refresh',
        },
        { expiresIn: '7d' },
      );

      console.log('✅ [Auth] Login bem-sucedido:', user.email);

      return {
        access_token: accessToken,
        refresh_token: refreshToken,
        user: {
          ...user,
          workspaceSelected: user.workspaceSelected,
        },
      };
    } catch (error) {
      console.error('❌ [Auth] Erro no login:', error);

      if (error instanceof UnauthorizedException) {
        throw error;
      }

      // Se for erro de conexão com o banco
      if (
        error.code === 'P2024' ||
        error.message?.includes('connection pool')
      ) {
        console.error('🔌 [Auth] Erro de conexão com o banco:', error.message);
        throw new UnauthorizedException(
          'Erro interno do servidor. Tente novamente em alguns segundos.',
        );
      }

      throw new UnauthorizedException('Erro interno do servidor');
    }
  }

  async signInWithGoogle(inviteToken?: string) {
    console.log('🔐 Iniciando processo de login com Google...');
    console.log('🔍 Configurações do Supabase...');
    console.log('🎯 Token do convite:', inviteToken || 'Nenhum');

    try {
      // Verificar se as configurações do Supabase estão corretas
      const supabaseUrl = this.configService.get<string>('SUPABASE_URL');
      const supabaseAnonKey =
        this.configService.get<string>('SUPABASE_ANON_KEY');

      console.log('🌐 Supabase URL:', supabaseUrl);
      console.log(
        '🔑 Supabase Anon Key:',
        supabaseAnonKey ? 'Configurado' : 'Não configurado',
      );

      if (!supabaseUrl || !supabaseAnonKey) {
        console.error('❌ Configurações do Supabase não encontradas');
        throw new BadRequestException(
          'Configurações do Supabase não encontradas',
        );
      }

      console.log('✅ Configurações do Supabase verificadas');

      const frontendUrl =
        this.configService.get('FRONTEND_URL') ||
        process.env.FRONTEND_URL ||
        'http://localhost:3002';
      const nodeEnv = this.configService.get('NODE_ENV') || 'development';

      // Forçar uso da porta 3002 para desenvolvimento
      const redirectUrl =
        nodeEnv === 'development'
          ? 'http://localhost:3002/auth/callback'
          : `${frontendUrl}/auth/callback`;

      console.log('🌐 Frontend URL:', frontendUrl);
      console.log('🌍 Ambiente:', nodeEnv);
      console.log('🌐 URL de redirecionamento configurada:', redirectUrl);
      console.log('🔗 Iniciando OAuth com Google...');

      // Preparar queryParams para incluir token do convite se fornecido
      const queryParams: any = {
        access_type: 'offline',
        prompt: 'consent',
      };

      if (inviteToken) {
        queryParams.invite_token = inviteToken;
      }

      console.log('🔐 Query params do OAuth:', queryParams);

      const { data, error } = await this.supabaseService
        .getClient()
        .auth.signInWithOAuth({
          provider: 'google',
          options: {
            redirectTo: redirectUrl,
            queryParams: queryParams,
          },
        });

      console.log(
        '🔍 Resposta do Supabase OAuth:',
        JSON.stringify({ data, error }, null, 2),
      );

      if (error) {
        console.error('❌ Erro no login com Google:', error.message);
        console.error('🔍 Detalhes do erro:', error);

        // Verificar se é um erro de configuração do Google OAuth
        if (
          error.message.includes('OAuth') ||
          error.message.includes('provider')
        ) {
          console.error(
            '⚠️ Possível problema de configuração do Google OAuth no Supabase',
          );
          console.error(
            '📝 Verifique se o Google OAuth está configurado no painel do Supabase',
          );
        }

        throw new BadRequestException(error.message);
      }

      if (!data.url) {
        console.error('❌ URL de redirecionamento não gerada');
        throw new BadRequestException('URL de redirecionamento não gerada');
      }

      console.log('✅ URL de redirecionamento do Google gerada com sucesso!');
      console.log('🌐 URL:', data.url);

      const response = {
        url: data.url,
      };

      console.log(
        '📤 Resposta do login com Google:',
        JSON.stringify(response, null, 2),
      );

      return response;
    } catch (error) {
      console.error('💥 Erro inesperado no login com Google:', error);
      console.error('🔍 Stack trace:', error.stack);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(
        'Erro interno no servidor durante login com Google',
      );
    }
  }

  async handleOAuthCallback(dto: OAuthCallbackDto, inviteToken?: string) {
    console.log('🔄 Processando callback do OAuth...');
    console.log('🆔 User ID:', dto.user.id);
    console.log('📧 Email:', dto.user.email);
    console.log('👤 Nome:', dto.user.user_metadata?.name);
    console.log('🎯 Token do convite:', inviteToken || 'Nenhum');
    console.log(
      '🔍 Dados completos do usuário:',
      JSON.stringify(dto.user, null, 2),
    );

    try {
      console.log('🔍 Verificando se usuário existe no banco...');

      // Verificar se o usuário já existe no banco local
      let user = await this.prisma.profile.findUnique({
        where: { id: dto.user.id },
      });

      console.log(
        '🔍 Resultado da busca por ID:',
        user ? 'Encontrado' : 'Não encontrado',
      );

      if (!user) {
        console.log('🔍 Verificando se existe por email (migração)...');

        // Verificar se existe por email (caso de migração)
        user = await this.prisma.profile.findUnique({
          where: { email: dto.user.email! },
        });

        console.log(
          '🔍 Resultado da busca por email:',
          user ? 'Encontrado' : 'Não encontrado',
        );

        if (user) {
          console.log('🔄 Atualizando ID do usuário existente...');
          console.log('🆔 ID antigo:', user.id);
          console.log('🆔 ID novo:', dto.user.id);

          user = await this.prisma.profile.update({
            where: { id: user.id },
            data: { id: dto.user.id },
          });

          console.log('✅ ID atualizado com sucesso');
        }
      }

      if (!user) {
        console.log('🆕 Criando novo usuário via OAuth...');

        // Gerar slug único
        let username = this.profileRepository.makeSlug(
          dto.user.user_metadata?.name || dto.user.email!,
        );
        console.log('🔗 username gerado:', username);

        const existingBySlug = await this.prisma.profile.findUnique({
          where: { username },
        });

        if (existingBySlug) {
          console.log('⚠️ Slug já existe, gerando novo...');
          username = this.profileRepository.makeSlug(
            `${dto.user.user_metadata?.name || dto.user.email!}-${Date.now()}`,
          );
          console.log('🔗 Novo slug:', username);
        }

        console.log('📝 Dados para criação:', {
          id: dto.user.id,
          name: dto.user.user_metadata?.name || dto.user.email!,
          email: dto.user.email!,
          username,
          profilePicture: dto.user.user_metadata?.avatar_url || null,
          displayName: dto.user.user_metadata?.name || dto.user.email!,
          role: 'SELF_MAKER',
          completedOnboarding: false,
          emailConfirmed: true,
        });

        // Criar novo profile e workspace em transação
        console.log(
          '🏗️ [Auth] Criando profile e workspace via OAuth em transação...',
        );

        const workspaceSlug = this.profileRepository.makeSlug(
          `${dto.user.user_metadata?.name || dto.user.email! || 'Meu'} Workspace`,
        );
        const workspaceUuid = uuidv4();

        try {
          const result = await this.prisma.$transaction(async (tx) => {
            console.log('🔄 [Auth] Iniciando transação...');

            // Criar o profile
            const newUser = await tx.profile.create({
              data: {
                id: dto.user.id,
                name: dto.user.user_metadata?.name || dto.user.email!,
                email: dto.user.email!,
                username,
                profilePicture: dto.user.user_metadata?.avatar_url || null,
                displayName: dto.user.user_metadata?.name || dto.user.email!,
                role: 'VIEWER',
                completedOnboarding: false,
                emailConfirmed: true, // Usuário autenticado pelo OAuth já tem email confirmado
              },
            });

            console.log('✅ [Auth] Profile OAuth criado:', newUser.id);

            // Criar o workspace
            const workspace = await tx.workspace.create({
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

            // Criar o WorkspaceMember com tratamento de erro específico
            console.log('🔗 [Auth] Tentando criar WorkspaceMember...');
            console.log('📋 Dados do WorkspaceMember:', {
              profileId: newUser.id,
              workspaceId: workspace.id,
              role: 'ADMIN',
              status: 'ACTIVE',
            });

            let workspaceMember;
            try {
              workspaceMember = await tx.workspaceMember.create({
                data: {
                  profileId: newUser.id,
                  workspaceId: workspace.id,
                  role: 'ADMIN',
                  status: 'ACTIVE',
                },
              });
              console.log(
                '✅ [Auth] WorkspaceMember OAuth criado com sucesso:',
                workspaceMember.id,
              );
            } catch (workspaceMemberError) {
              console.error(
                '❌ [Auth] Erro ao criar WorkspaceMember:',
                workspaceMemberError,
              );
              console.error('🔍 Detalhes do erro:', {
                message: workspaceMemberError.message,
                code: workspaceMemberError.code,
                meta: workspaceMemberError.meta,
              });
              throw workspaceMemberError;
            }

            // Atualizar profile com workspace selecionado
            const updatedUser = await tx.profile.update({
              where: { id: newUser.id },
              data: { workspaceSelectedId: workspace.id },
            });

            console.log(
              '✅ [Auth] Profile OAuth atualizado com workspace selecionado',
            );

            return { user: updatedUser, workspace, workspaceMember };
          });

          user = result.user;
          console.log('✅ [Auth] Transação OAuth concluída com sucesso');
          console.log('👤 [Auth] Usuário OAuth:', user.id);
          console.log('🏢 [Auth] Workspace OAuth:', result.workspace.id);
          console.log(
            '🔗 [Auth] WorkspaceMember OAuth criado:',
            result.workspaceMember.id,
          );

          // Verificar se a relação foi realmente criada
          const verificationMember =
            await this.prisma.workspaceMember.findFirst({
              where: {
                profileId: user.id,
                workspaceId: result.workspace.id,
              },
            });

          if (verificationMember) {
            console.log(
              '✅ [Auth] Verificação: WorkspaceMember encontrado no banco:',
              verificationMember.id,
            );
          } else {
            console.error(
              '❌ [Auth] Verificação: WorkspaceMember NÃO encontrado no banco!',
            );
          }

          console.log('✅ Usuário criado com sucesso!');
          console.log('🆔 Profile ID:', user.id);
          console.log('👤 Nome:', user.name);
          console.log('🔗 Slug:', user.username);
          console.log('📧 Email:', user.email);
          console.log('✅ Email confirmado:', user.emailConfirmed);

          // Criar assinatura gratuita para o novo usuário OAuth
          console.log(
            '🆓 [Auth] Criando assinatura gratuita para usuário OAuth...',
          );
          try {
            await this.billingService.createFreeSubscription(
              result.workspace.id,
            );
            console.log(
              '✅ [Auth] Assinatura gratuita criada com sucesso para usuário OAuth',
            );
          } catch (billingError) {
            console.error(
              '⚠️ [Auth] Erro ao criar assinatura gratuita para usuário OAuth:',
              billingError.message,
            );
            console.log(
              '💡 Usuário OAuth será criado sem assinatura, mas pode criar manualmente depois',
            );
            // Não falhar o registro OAuth por causa do erro de billing
          }
        } catch (transactionError) {
          console.error('❌ [Auth] Erro na transação OAuth:', transactionError);
          console.error('🔍 Stack trace:', transactionError.stack);
          throw transactionError;
        }
      } else {
        console.log('✅ Usuário já existe, atualizando dados...');
        console.log('👤 Nome atual:', user.name);
        console.log('👤 Nome novo:', dto.user.user_metadata?.name || user.name);

        // Atualizar dados do usuário existente
        user = await this.prisma.profile.update({
          where: { id: user.id },
          data: {
            name: dto.user.user_metadata?.name || user.name,
            email: dto.user.email!,
            profilePicture:
              dto.user.user_metadata?.avatar_url || user.profilePicture,
            displayName: dto.user.user_metadata?.name || user.displayName,
            updatedAt: new Date(),
          },
        });

        console.log('✅ Usuário atualizado com sucesso!');
        console.log('👤 Nome atualizado:', user.name);
        console.log('🖼️ Avatar atualizado:', user.profilePicture);
      }

      console.log('🎫 Gerando tokens JWT...');

      // Gerar token JWT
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

      // Buscar usuário com workspace selecionado
      const userWithWorkspace = await this.prisma.profile.findUnique({
        where: { id: user.id },
        include: {
          workspaceSelected: true,
        },
      });

      const response = {
        access_token: accessToken,
        refresh_token: refreshToken,
        user: {
          ...userWithWorkspace,
          slug: user.username,
        },
        invite_token: inviteToken, // Incluir token do convite na resposta
      };

      console.log('📤 Resposta final:', JSON.stringify(response, null, 2));

      return response;
    } catch (error) {
      console.error('❌ Erro ao processar callback do OAuth:', error);
      console.error('🔍 Stack trace:', error.stack);
      console.error('🔍 Tipo do erro:', error.constructor.name);
      console.error('🔍 Mensagem do erro:', error.message);
      throw new BadRequestException('Erro ao processar autenticação OAuth');
    }
  }

  async getProfile(userId: string) {
    // Buscar API keys do workspace do usuário
    const apiKeys = await this.prisma.apiKey.findMany({
      where: { workspaceId: userId },
      select: {
        id: true,
        name: true,
        isActive: true,
        createdAt: true,
      },
    });

    return apiKeys;
  }

  async createApiKey(userId: string, createApiKeyDto: CreateApiKeyDto) {
    const { name } = createApiKeyDto;

    // Gerar chave única
    const key = `wab_${uuidv4().replace(/-/g, '')}`;

    const apiKey = await this.prisma.apiKey.create({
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
  }

  async refreshApiKey(userId: string) {
    // Desativar todas as API keys existentes do workspace
    await this.prisma.apiKey.updateMany({
      where: { workspaceId: userId },
      data: { isActive: false },
    });

    // Criar nova API key
    const newApiKey = await this.createApiKey(userId, {
      name: 'API Key Renovada',
    });

    return {
      apiKey: newApiKey.key,
      message: 'API Key renovada com sucesso',
    };
  }

  async validateToken(token: string) {
    try {
      console.log('🔍 [Auth] Validando token...');

      // Verificar se o token é válido
      const payload = await this.jwtService.verifyAsync(token, {
        secret:
          this.configService.get<string>('JWT_SECRET') || 'default-secret-key',
      });

      console.log('✅ [Auth] Token válido, buscando usuário:', payload.sub);

      // Buscar usuário no banco
      const user = await this.prisma.profile.findUnique({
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
        throw new UnauthorizedException('Usuário não encontrado');
      }

      console.log('✅ [Auth] Usuário validado:', user.email);
      return user;
    } catch (error) {
      console.log('⚠️ [Auth] Token inválido ou expirado:', error.message);
      throw new UnauthorizedException('Token inválido');
    }
  }

  async refreshToken(refreshToken: string) {
    try {
      console.log('🔄 [Auth] Tentativa de refresh token');

      const payload = this.jwtService.verify(refreshToken);

      if (payload.type !== 'refresh') {
        throw new UnauthorizedException('Token inválido');
      }

      const user = await this.prisma.profile.findUnique({
        where: { id: payload.sub },
      });

      if (!user) {
        throw new UnauthorizedException('Usuário não encontrado');
      }

      const newAccessToken = this.jwtService.sign(
        {
          sub: user.id,
          role: user.role,
          completedOnboarding: user.completedOnboarding,
        },
        { expiresIn: '7d' },
      );

      const newRefreshToken = this.jwtService.sign(
        {
          sub: user.id,
          type: 'refresh',
        },
        { expiresIn: '7d' },
      );

      console.log('✅ [Auth] Token renovado com sucesso para:', user.email);

      return {
        access_token: newAccessToken,
        refresh_token: newRefreshToken,
        user,
      };
    } catch (error) {
      console.error('❌ [Auth] Erro ao renovar token:', error);
      throw new UnauthorizedException('Token de refresh inválido');
    }
  }

  async validateApiKey(apiKey: string) {
    const key = await this.prisma.apiKey.findUnique({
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
  }

  async validateUser(payload: any) {
    const user = await this.prisma.profile.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        email: true,
        name: true,
      },
    });

    return user;
  }

  /**
   * 🔐 Login com Google usando Neon Auth
   */
  async loginWithGoogleNeon(accessToken: string) {
    console.log('🔐 [Auth] Iniciando login com Google via Neon Auth');

    try {
      // Verificar o token no Neon Auth
      const tokenResult = await this.neonAuthService.verifyToken(accessToken);
      const userId = tokenResult.userId;

      console.log('✅ [Auth] Token válido para usuário:', userId);

      // Buscar usuário no Neon Auth
      const neonUser = await this.neonAuthService.getUserById(userId);
      
      if (!neonUser) {
        throw new UnauthorizedException('Usuário não encontrado no Neon Auth');
      }

      console.log('👤 [Auth] Usuário encontrado no Neon Auth:', neonUser.email);

      // Verificar se usuário existe no banco local
      let user = await this.prisma.profile.findUnique({
        where: { id: userId },
        include: {
          workspaceSelected: true,
        },
      });

      // Se não existe, criar novo usuário
      if (!user) {
        console.log('🆕 [Auth] Criando novo usuário no banco local...');
        
        // Gerar slug único
        let username = this.profileRepository.makeSlug(
          neonUser.displayName || neonUser.email,
        );

        const existingBySlug = await this.prisma.profile.findUnique({
          where: { username },
        });

        if (existingBySlug) {
          username = this.profileRepository.makeSlug(
            `${neonUser.displayName || neonUser.email}-${Date.now()}`,
          );
        }

        // Criar usuário e workspace em transação
        const workspaceSlug = this.profileRepository.makeSlug(
          `${neonUser.displayName || neonUser.email || 'Meu'} Workspace`,
        );
        const workspaceUuid = uuidv4();

        const result = await this.prisma.$transaction(async (tx) => {
          // Criar o profile
          const newUser = await tx.profile.create({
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

          // Criar o workspace
          const workspace = await tx.workspace.create({
            data: {
              name: `${neonUser.displayName || neonUser.email || 'Meu'} Workspace`,
              description: 'Workspace padrão criado automaticamente',
              slug: workspaceSlug,
              is_default: true,
              settings: { theme: 'light', features: ['ai', 'automation'] },
              createdById: newUser.id,
            },
          });

          // Associar usuário ao workspace
          await tx.workspaceMember.create({
            data: {
              workspaceId: workspace.id,
              profileId: newUser.id,
              role: 'ADMIN',
            },
          });

          // Atualizar workspace selecionado
          await tx.profile.update({
            where: { id: newUser.id },
            data: { workspaceSelectedId: workspace.id },
          });

          return { user: newUser, workspace };
        });

        // Buscar o usuário com workspaceSelected incluído
        user = await this.prisma.profile.findUnique({
          where: { id: result.user.id },
          include: {
            workspaceSelected: true,
          },
        });

        console.log('✅ [Auth] Usuário criado com sucesso:', user?.id);
      } else {
        console.log('✅ [Auth] Usuário existente encontrado:', user.id);
      }

      // Verificar se user foi definido
      if (!user) {
        throw new UnauthorizedException('Erro ao criar ou encontrar usuário');
      }

      // Gerar tokens JWT
      const accessTokenJwt = this.jwtService.sign(
        {
          sub: user.id,
          role: user.role,
          completedOnboarding: user.completedOnboarding,
        },
        { expiresIn: '7d' },
      );

      const refreshToken = this.jwtService.sign(
        {
          sub: user.id,
          type: 'refresh',
        },
        { expiresIn: '7d' },
      );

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
    } catch (error) {
      console.error('❌ [Auth] Erro no login com Google via Neon Auth:', error);
      throw new UnauthorizedException('Erro ao fazer login com Google');
    }
  }

  /**
   * 🔗 Conectar conta Google ao usuário atual
   */
  async connectGoogleAccount(userId: string, accessToken: string) {
    console.log('🔗 [Auth] Conectando conta Google ao usuário:', userId);

    try {
      // Verificar se o usuário existe
      const user = await this.prisma.profile.findUnique({
        where: { id: userId },
      });

      if (!user) {
        throw new NotFoundException('Usuário não encontrado');
      }

      // Verificar token no Neon Auth
      const tokenResult = await this.neonAuthService.verifyToken(accessToken);
      
      if (tokenResult.userId !== userId) {
        throw new UnauthorizedException('Token não corresponde ao usuário');
      }

      // Buscar conta conectada
      const connectedAccount = await this.neonAuthService.getConnectedAccount(userId, 'google');
      
      if (!connectedAccount) {
        throw new BadRequestException('Conta Google não encontrada');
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
    } catch (error) {
      console.error('❌ [Auth] Erro ao conectar conta Google:', error);
      throw error;
    }
  }

  /**
   * 🔑 Obter token de acesso do Google para o usuário
   */
  async getGoogleAccessToken(userId: string) {
    console.log('🔑 [Auth] Obtendo token de acesso do Google para usuário:', userId);

    try {
      const accessToken = await this.neonAuthService.getAccessToken(userId, 'google');
      
      console.log('✅ [Auth] Token de acesso do Google obtido com sucesso');
      
      return {
        accessToken: accessToken.accessToken,
        expiresAt: accessToken.expiresAt,
        scopes: accessToken.scopes,
      };
    } catch (error) {
      console.error('❌ [Auth] Erro ao obter token de acesso do Google:', error);
      throw new UnauthorizedException('Não foi possível obter token de acesso do Google');
    }
  }
}
