import {
  Controller,
  Get,
  Post,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
  BadRequestException,
} from '@nestjs/common';
import { JwtAuthGuard } from 'src/auth/jwt.auth.guard';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { WorkspaceInviteService } from './workspace-invite.service';
import { z } from 'zod';

// Schema para validação de token
const TokenParamSchema = z.object({
  token: z.string().uuid('Token deve ser um UUID válido'),
});

@Controller('workspace-invites')
export class WorkspaceInviteController {
  constructor(
    private readonly workspaceInviteService: WorkspaceInviteService,
  ) {}

  @Get(':token')
  async getInviteByToken(@Param() params: any) {
    try {
      console.log('🔍 [WorkspaceInviteController] Buscando convite por token');
      console.log('📋 [WorkspaceInviteController] Parâmetros:', params);

      const { token } = TokenParamSchema.parse(params);

      const invite = await this.workspaceInviteService.getInviteByToken(token);

      console.log(
        '✅ [WorkspaceInviteController] Convite encontrado:',
        invite.id,
      );
      return invite;
    } catch (error) {
      console.error(
        '❌ [WorkspaceInviteController] Erro ao buscar convite:',
        error,
      );
      if (error instanceof z.ZodError) {
        throw new BadRequestException({
          message: 'Token inválido',
          errors: error.errors.map((err) => ({
            field: err.path.join('.'),
            message: err.message,
          })),
        });
      }
      throw error;
    }
  }

  @Post(':token/accept')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async acceptInvite(@Param() params: any, @CurrentUser() payload: any) {
    try {
      console.log('✅ [WorkspaceInviteController] Aceitando convite');
      console.log('📋 [WorkspaceInviteController] Parâmetros:', params);
      console.log('👤 [WorkspaceInviteController] Usuário atual:', payload.sub);

      const { token } = TokenParamSchema.parse(params);

      const result = await this.workspaceInviteService.acceptInvite(
        token,
        payload.sub,
      );

      console.log('✅ [WorkspaceInviteController] Convite aceito com sucesso');
      return result;
    } catch (error) {
      console.error(
        '❌ [WorkspaceInviteController] Erro ao aceitar convite:',
        error,
      );
      if (error instanceof z.ZodError) {
        throw new BadRequestException({
          message: 'Token inválido',
          errors: error.errors.map((err) => ({
            field: err.path.join('.'),
            message: err.message,
          })),
        });
      }
      throw error;
    }
  }
}
