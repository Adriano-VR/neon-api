import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { SupabaseService } from 'src/supabase/supabase.service';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { OAuthCallbackDto } from './dto/oauth-callback.dto';
import { RegisterDto } from './dto/register.dto';
import { JwtAuthGuard } from './jwt.auth.guard';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private supabaseService: SupabaseService,
  ) { }

  @Post('register')
  @ApiOperation({ summary: 'Registrar um novo usuário' })
  @ApiResponse({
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
  })
  @ApiResponse({ status: 409, description: 'Usuário já existe' })
  async register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Fazer login' })
  @ApiResponse({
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
  })
  @ApiResponse({ status: 401, description: 'Credenciais inválidas' })
  async login(@Body() loginDto: LoginDto) {
    console.log('🔐 [Auth] Tentativa de login00:', loginDto.email);
    return this.authService.login(loginDto);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Obter perfil do usuário atual' })
  @ApiResponse({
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
  })
  @ApiResponse({ status: 401, description: 'Token inválido' })
  async getProfile(@CurrentUser() user: any) {
    return this.authService.getProfile(user.id);
  }

  @Post('refresh-api-key')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Renovar API key' })
  @ApiResponse({
    status: 201,
    description: 'API key renovada com sucesso',
    schema: {
      example: {
        apiKey: 'wab_newkey1234567890abcdef',
        message: 'API Key renovada com sucesso',
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Token inválido' })
  async refreshApiKey(@CurrentUser() user: any) {
    return this.authService.refreshApiKey(user.id);
  }

  @Post('refresh')
  @ApiOperation({ summary: 'Renovar token de acesso' })
  @ApiResponse({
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
  })
  @ApiResponse({ status: 401, description: 'Token de refresh inválido' })
  async refresh(@Body() body: { refreshToken: string }) {
    return this.authService.refreshToken(body.refreshToken);
  }

  @Post('validate-token')
  @ApiOperation({ summary: 'Validar token de acesso' })
  @ApiResponse({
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
  })
  @ApiResponse({
    status: 200,
    description: 'Token inválido',
    schema: {
      example: {
        valid: false,
        message: 'Token inválido',
      },
    },
  })
  async validateToken(@Body() body: { access_token: string }) {
    try {
      const user = await this.authService.validateToken(body.access_token);
      return {
        valid: true,
        user,
      };
    } catch (error) {
      console.log(
        '⚠️ [Auth Controller] Token inválido - retornando resposta de validação',
      );
      return {
        valid: false,
        message: 'Token inválido',
      };
    }
  }

  @Post('google')
  @HttpCode(HttpStatus.OK)
  async signInWithGoogle(@Body() body: { invite_token?: string }) {
    console.log('🔐 Recebendo requisição de login com Google');
    console.log('📅 Timestamp:', new Date().toISOString());
    console.log('📝 Body recebido:', JSON.stringify(body, null, 2));
    console.log('🎯 Token do convite:', body.invite_token || 'Nenhum');

    try {
      const result = await this.authService.signInWithGoogle(body.invite_token);
      console.log('✅ Login com Google processado com sucesso');
      console.log('📤 Resposta enviada:', JSON.stringify(result, null, 2));
      return result;
    } catch (error) {
      console.error('❌ Erro no controller do Google:', error);
      console.error('🔍 Stack trace:', error.stack);
      throw error;
    }
  }

  @Post('oauth/callback')
  async handleOAuthCallback(@Body() dto: OAuthCallbackDto) {
    console.log('🔄 Recebendo callback do OAuth');
    console.log('📅 Timestamp:', new Date().toISOString());
    console.log('🆔 User ID:', dto.user.id);
    console.log('📧 Email:', dto.user.email);
    console.log('👤 Nome:', dto.user.user_metadata?.name);
    console.log('🖼️ Avatar:', dto.user.user_metadata?.avatar_url);
    console.log('🔍 Dados completos recebidos:', JSON.stringify(dto, null, 2));

    try {
      const result = await this.authService.handleOAuthCallback(dto);
      console.log('✅ Callback do OAuth processado com sucesso');
      console.log('📤 Resposta enviada:', JSON.stringify(result, null, 2));
      return result;
    } catch (error) {
      console.error('❌ Erro no controller do callback:', error);
      console.error('🔍 Stack trace:', error.stack);
      throw error;
    }
  }

  @Get('google/callback')
  async handleGoogleCallback(
    @Query('code') code: string,
    @Query('state') state?: string,
    @Query('invite_token') inviteToken?: string,
  ) {
    console.log('🔄 Recebendo callback do Google OAuth');
    console.log('📅 Timestamp:', new Date().toISOString());
    console.log('📝 Code:', code ? 'Presente' : 'Ausente');
    console.log('🔐 State:', state ? 'Presente' : 'Ausente');
    console.log('🎯 Invite Token:', inviteToken ? 'Presente' : 'Ausente');

    if (!code) {
      console.error('❌ Code não fornecido');
      throw new BadRequestException('Código de autorização não fornecido');
    }

    try {
      // Garantir que os clientes Supabase estão inicializados
      const supabaseClient = this.supabaseService.getClient();
      if (!supabaseClient) {
        console.error('❌ Cliente Supabase não inicializado');
        throw new BadRequestException('Erro de configuração do servidor');
      }

      console.log('🔐 Processando code com Supabase...');
      console.log('📝 Code a ser processado:', code);

      // Processar o code com o Supabase para obter os dados reais do usuário
      const { data, error } =
        await supabaseClient.auth.exchangeCodeForSession(code);

      console.log('🔍 Resultado do exchangeCodeForSession:');
      console.log('  - Error:', error ? error.message : 'Nenhum erro');
      console.log('  - Data:', data ? 'Presente' : 'Ausente');
      console.log('  - User:', data?.user ? 'Presente' : 'Ausente');

      if (error) {
        console.error('❌ Erro ao trocar code por sessão:', error);
        throw new BadRequestException(
          'Erro ao processar código de autorização',
        );
      }

      if (!data.user) {
        console.error('❌ Usuário não encontrado na sessão');
        throw new BadRequestException('Usuário não encontrado');
      }

      console.log('✅ Usuário obtido do Supabase:', data.user.id);
      console.log('📧 Email:', data.user.email);
      console.log('👤 Nome:', data.user.user_metadata?.name);
      console.log('🖼️ Avatar:', data.user.user_metadata?.avatar_url);

      const dto: OAuthCallbackDto = {
        user: data.user,
        session: data.session,
      };

      const result = await this.authService.handleOAuthCallback(
        dto,
        inviteToken,
      );
      console.log('✅ Callback do Google processado com sucesso');
      console.log('📤 Resposta enviada:', JSON.stringify(result, null, 2));
      return result;
    } catch (error) {
      console.error('❌ Erro no controller do callback do Google:', error);
      console.error('🔍 Stack trace:', error.stack);
      throw error;
    }
  }

  @Post('google/neon')
  @ApiOperation({ summary: 'Login com Google usando Neon Auth' })
  @ApiResponse({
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
  })
  @HttpCode(HttpStatus.OK)
  async loginWithGoogleNeon(@Body() body: { accessToken: string }) {
    console.log('🔐 [Controller] Iniciando login com Google via Neon Auth');
    
    try {
      const result = await this.authService.loginWithGoogleNeon(body.accessToken);
      
      console.log('✅ [Controller] Login com Google via Neon Auth bem-sucedido');
      return result;
    } catch (error) {
      console.error('❌ [Controller] Erro no login com Google via Neon Auth:', error);
      throw error;
    }
  }

  @Post('google/connect')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Conectar conta Google ao usuário atual' })
  @ApiResponse({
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
  })
  @HttpCode(HttpStatus.OK)
  async connectGoogleAccount(
    @CurrentUser() user: any,
    @Body() body: { accessToken: string },
  ) {
    console.log('🔗 [Controller] Conectando conta Google ao usuário:', user.id);
    
    try {
      const result = await this.authService.connectGoogleAccount(user.id, body.accessToken);
      
      console.log('✅ [Controller] Conta Google conectada com sucesso');
      return result;
    } catch (error) {
      console.error('❌ [Controller] Erro ao conectar conta Google:', error);
      throw error;
    }
  }

  @Get('google/token')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Obter token de acesso do Google para o usuário' })
  @ApiResponse({
    status: 200,
    description: 'Token de acesso obtido com sucesso',
    schema: {
      example: {
        accessToken: 'google_access_token',
        expiresAt: '2024-01-01T00:00:00.000Z',
        scopes: ['https://www.googleapis.com/auth/userinfo.email'],
      },
    },
  })
  async getGoogleAccessToken(@CurrentUser() user: any) {
    console.log('🔑 [Controller] Obtendo token de acesso do Google para usuário:', user.id);
    
    try {
      const result = await this.authService.getGoogleAccessToken(user.id);
      
      console.log('✅ [Controller] Token de acesso do Google obtido com sucesso');
      return result;
    } catch (error) {
      console.error('❌ [Controller] Erro ao obter token de acesso do Google:', error);
      throw error;
    }
  }
}
