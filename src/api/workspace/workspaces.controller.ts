import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { Profile } from '@prisma/client';
import { ZodValidationPipe } from 'nestjs-zod';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { JwtAuthGuard } from 'src/auth/jwt.auth.guard';
import { ModelQuery } from 'src/types/infTypes';
import {
  CreateWorkspaceDto,
  CreateWorkspaceSchema,
} from './dto/create-workspace';
import {
  WorkspaceIdDto,
  WorkspaceIdSchema,
  WorkspaceSlugDto,
  WorkspaceSlugSchema,
} from './dto/params-workspace';
import {
  UpdateWorkspaceDto,
  UpdateWorkspaceSchema,
} from './dto/update-workspace';
import { WorkspacesService } from './workspaces.service';

@Controller('workspaces')
export class WorkspacesController {
  constructor(private readonly workspacesService: WorkspacesService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(JwtAuthGuard)
  async create(
    @Body() createWorkspaceDto: CreateWorkspaceDto,
    @CurrentUser() payload: any,
  ) {
    const profileId = payload.sub;
    console.log('🏗️ Criando workspace para usuário:', profileId);
    console.log('📦 Dados recebidos:', createWorkspaceDto);

    try {
      // Validar manualmente com Zod
      const validatedData = CreateWorkspaceSchema.parse(createWorkspaceDto);
      console.log('✅ CREATE WORKSPACE - Validated data:', validatedData);

      return this.workspacesService.create(validatedData, profileId);
    } catch (error) {
      console.error('❌ CREATE WORKSPACE - Validation error:', error);
      throw error;
    }
  }

  @Get()
  async findAll(@Query() query: ModelQuery<'Workspace'>) {
    return this.workspacesService.findAll(query);
  }

  @Get('count')
  async count(@Query() query: ModelQuery<'Workspace'>) {
    return { count: await this.workspacesService.count(query) };
  }

  @Get('my-workspaces')
  @UseGuards(JwtAuthGuard)
  async myWorkspaces(@CurrentUser() payload: any) {
    const profileId = payload.sub;
    console.log('🔍 Buscando workspaces do usuário:', profileId);

    try {
      // Primeiro, buscar todos os workspaces para testar
      const allWorkspaces = await this.workspacesService.findAll({});
      const allWorkspacesData = Array.isArray(allWorkspaces)
        ? allWorkspaces
        : allWorkspaces.data || [];
      console.log(
        '📊 Total de workspaces encontrados:',
        allWorkspacesData.length || 0,
      );

      // Depois, buscar os workspaces do usuário
      const userWorkspaces = await this.workspacesService.findAll({
        where: {
          members: {
            some: {
              profileId: profileId,
            },
          },
        },
        include: {
          members: true,
        },
      });

      const userWorkspacesData = Array.isArray(userWorkspaces)
        ? userWorkspaces
        : userWorkspaces.data || [];
      console.log(
        '👥 Workspaces do usuário encontrados:',
        userWorkspacesData.length || 0,
      );
      return userWorkspaces;
    } catch (error) {
      console.error('❌ Erro ao buscar workspaces:', error);
      throw error;
    }
  }

  @Get('slug/:slug')
  async findBySlug(
    @Param(new ZodValidationPipe(WorkspaceSlugSchema)) params: WorkspaceSlugDto,
  ) {
    return this.workspacesService.findBySlug(params.slug);
  }

  @Get(':id')
  async findOne(
    @Param(new ZodValidationPipe(WorkspaceIdSchema)) params: WorkspaceIdDto,
  ) {
    return this.workspacesService.findOne(params.id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  async update(
    @Param(new ZodValidationPipe(WorkspaceIdSchema)) params: WorkspaceIdDto,
    @Body() updateWorkspaceDto: UpdateWorkspaceDto,
    @CurrentUser() payload: any,
  ) {
    const profileId = payload.sub;
    console.log('✏️ Atualizando workspace:', params.id);
    console.log('👤 Usuário:', profileId);
    console.log('📦 Dados recebidos:', updateWorkspaceDto);

    try {
      // Validar manualmente com Zod
      const validatedData = UpdateWorkspaceSchema.parse(updateWorkspaceDto);
      console.log('✅ UPDATE WORKSPACE - Validated data:', validatedData);

      return this.workspacesService.update(params.id, validatedData, profileId);
    } catch (error) {
      console.error('❌ UPDATE WORKSPACE - Validation error:', error);
      throw error;
    }
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @Param(new ZodValidationPipe(WorkspaceIdSchema)) params: WorkspaceIdDto,
  ) {
    await this.workspacesService.remove(params.id);
    return { message: 'Workspace removido com sucesso' };
  }

  @Delete(':id/hard')
  @HttpCode(HttpStatus.NO_CONTENT)
  async hardDelete(
    @Param(new ZodValidationPipe(WorkspaceIdSchema)) params: WorkspaceIdDto,
  ) {
    await this.workspacesService.hardDelete(params.id);
    return { message: 'Workspace removido permanentemente' };
  }

  @Patch(':id/set-default')
  @UseGuards(JwtAuthGuard)
  async setDefault(
    @Param(new ZodValidationPipe(WorkspaceIdSchema)) params: WorkspaceIdDto,
    @CurrentUser() payload: any,
  ) {
    const profileId = payload.sub;
    console.log('⭐ Definindo workspace como padrão:', params.id);
    console.log('👤 Usuário:', profileId);

    try {
      return this.workspacesService.setDefault(params.id, profileId);
    } catch (error) {
      console.error('❌ SET DEFAULT WORKSPACE - Error:', error);
      throw error;
    }
  }
}
