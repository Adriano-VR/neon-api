import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { JwtAuthGuard } from 'src/auth/jwt.auth.guard';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { WorkspaceMemberService } from './workspace-member.service';
import { CreateWorkspaceMemberDto } from './dto/create-workspace-member';
import { z } from 'zod';

// Schema para validação de criação de membro
const CreateWorkspaceMemberSchema = z.object({
  profileId: z.string().uuid('ID do perfil deve ser um UUID válido'),
  role: z.enum(['ADMIN', 'EDITOR', 'VIEWER']).default('EDITOR'),
  status: z
    .enum(['ACTIVE', 'PENDING', 'SUSPENDED', 'removed'])
    .default('PENDING'),
});

// Schema para validação de parâmetros
const WorkspaceIdParamSchema = z.object({
  workspaceId: z.string().uuid('ID do workspace deve ser um UUID válido'),
});

const MemberIdParamSchema = z.object({
  workspaceId: z.string().uuid('ID do workspace deve ser um UUID válido'),
  memberId: z.string().uuid('ID do membro deve ser um UUID válido'),
});

@Controller('workspaces/:workspaceId/members')
@UseGuards(JwtAuthGuard)
export class WorkspaceMemberController {
  constructor(
    private readonly workspaceMemberService: WorkspaceMemberService,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async addMember(
    @Param() params: any,
    @Body() body: any,
    @CurrentUser() payload: any,
  ) {
    try {
      console.log(
        '👥 [WorkspaceMemberController] Adicionando membro ao workspace',
      );
      console.log('📋 [WorkspaceMemberController] Parâmetros:', params);
      console.log('📦 [WorkspaceMemberController] Body:', body);
      console.log('👤 [WorkspaceMemberController] Usuário atual:', payload.sub);

      // Validar parâmetros
      const { workspaceId } = WorkspaceIdParamSchema.parse(params);
      const validatedData = CreateWorkspaceMemberSchema.parse(body);

      const createDto: CreateWorkspaceMemberDto = {
        workspaceId,
        profileId: validatedData.profileId,
        role: validatedData.role,
        status: validatedData.status,
      };

      console.log('✅ [WorkspaceMemberController] Dados validados:', createDto);

      const result = await this.workspaceMemberService.addMember(
        createDto,
        payload.sub,
      );

      console.log(
        '✅ [WorkspaceMemberController] Membro adicionado com sucesso:',
        result.id,
      );
      return result;
    } catch (error) {
      console.error(
        '❌ [WorkspaceMemberController] Erro ao adicionar membro:',
        error,
      );
      if (error instanceof z.ZodError) {
        throw new BadRequestException({
          message: 'Dados de entrada inválidos',
          errors: error.errors.map((err) => ({
            field: err.path.join('.'),
            message: err.message,
          })),
        });
      }
      throw error;
    }
  }

  @Get()
  async getMembers(@Param() params: any, @CurrentUser() payload: any) {
    try {
      console.log(
        '👥 [WorkspaceMemberController] Listando membros do workspace',
      );
      console.log('📋 [WorkspaceMemberController] Parâmetros:', params);
      console.log('👤 [WorkspaceMemberController] Usuário atual:', payload.sub);

      const { workspaceId } = WorkspaceIdParamSchema.parse(params);

      const members = await this.workspaceMemberService.getMembers(
        workspaceId,
        payload.sub,
      );

      console.log(
        '✅ [WorkspaceMemberController] Membros encontrados:',
        members.length,
      );
      return members;
    } catch (error) {
      console.error(
        '❌ [WorkspaceMemberController] Erro ao listar membros:',
        error,
      );
      throw error;
    }
  }

  @Delete(':memberId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async removeMember(@Param() params: any, @CurrentUser() payload: any) {
    try {
      console.log(
        '👥 [WorkspaceMemberController] Removendo membro do workspace',
      );
      console.log('📋 [WorkspaceMemberController] Parâmetros:', params);
      console.log('👤 [WorkspaceMemberController] Usuário atual:', payload.sub);

      const { workspaceId, memberId } = MemberIdParamSchema.parse(params);

      await this.workspaceMemberService.removeMember(
        workspaceId,
        memberId,
        payload.sub,
      );

      console.log('✅ [WorkspaceMemberController] Membro removido com sucesso');
      return { message: 'Membro removido com sucesso' };
    } catch (error) {
      console.error(
        '❌ [WorkspaceMemberController] Erro ao remover membro:',
        error,
      );
      throw error;
    }
  }

  @Get('invites')
  @UseGuards(JwtAuthGuard)
  async getPendingInvites(@Param() params: any, @CurrentUser() payload: any) {
    try {
      console.log('📧 [WorkspaceMemberController] Listando convites pendentes');
      console.log('📋 [WorkspaceMemberController] Parâmetros:', params);
      console.log('👤 [WorkspaceMemberController] Usuário atual:', payload.sub);

      const { workspaceId } = WorkspaceIdParamSchema.parse(params);

      const invites = await this.workspaceMemberService.getPendingInvites(
        workspaceId,
        payload.sub,
      );

      console.log(
        '✅ [WorkspaceMemberController] Convites pendentes encontrados:',
        invites.length,
      );
      return invites;
    } catch (error) {
      console.error(
        '❌ [WorkspaceMemberController] Erro ao listar convites:',
        error,
      );
      throw error;
    }
  }

  @Post('invite')
  @HttpCode(HttpStatus.CREATED)
  async inviteMember(
    @Param() params: any,
    @Body() body: any,
    @CurrentUser() payload: any,
  ) {
    try {
      console.log(
        '📧 [WorkspaceMemberController] Enviando convite para membro',
      );
      console.log('📋 [WorkspaceMemberController] Parâmetros:', params);
      console.log('📦 [WorkspaceMemberController] Body:', body);
      console.log('👤 [WorkspaceMemberController] Usuário atual:', payload.sub);

      const { workspaceId } = WorkspaceIdParamSchema.parse(params);

      // Schema para convite por email
      const InviteMemberSchema = z.object({
        email: z.string().email('Email deve ser válido'),
        role: z.enum(['ADMIN', 'EDITOR', 'VIEWER']).default('EDITOR'),
        message: z.string().optional(),
      });

      const validatedData = InviteMemberSchema.parse(body);

      const result = await this.workspaceMemberService.inviteMember(
        workspaceId,
        validatedData.email,
        validatedData.role,
        validatedData.message,
        payload.sub,
      );

      console.log('✅ [WorkspaceMemberController] Convite enviado com sucesso');
      return result;
    } catch (error) {
      console.error(
        '❌ [WorkspaceMemberController] Erro ao enviar convite:',
        error,
      );
      if (error instanceof z.ZodError) {
        throw new BadRequestException({
          message: 'Dados de entrada inválidos',
          errors: error.errors.map((err) => ({
            field: err.path.join('.'),
            message: err.message,
          })),
        });
      }
      throw error;
    }
  }

  @Post(':inviteId/resend')
  @HttpCode(HttpStatus.OK)
  async resendInvite(@Param() params: any, @CurrentUser() payload: any) {
    try {
      console.log('🔄 [WorkspaceMemberController] Reenviando convite');
      console.log('📋 [WorkspaceMemberController] Parâmetros:', params);
      console.log('👤 [WorkspaceMemberController] Usuário atual:', payload.sub);

      const { inviteId } = params;

      const result = await this.workspaceMemberService.resendInvite(
        inviteId,
        payload.sub,
      );

      console.log(
        '✅ [WorkspaceMemberController] Convite reenviado com sucesso',
      );
      return result;
    } catch (error) {
      console.error(
        '❌ [WorkspaceMemberController] Erro ao reenviar convite:',
        error,
      );
      throw error;
    }
  }
}
