import {
  BadRequestException,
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
  Req,
  UseGuards,
} from '@nestjs/common';
import { ZodValidationPipe } from 'nestjs-zod';
import { ZodError } from 'zod';
import { JwtAuthGuard } from 'src/auth/jwt.auth.guard';
import { ModelQuery } from 'src/types/infTypes';
import { ProjectService } from './project.service';
import { CreateProjectDto, CreateProjectSchema } from './dto/create-project';
import {
  ProjectIdDto,
  ProjectIdSchema,
  ProjectNameDto,
  ProjectNameSchema,
} from './dto/params-project';
import { UpdateProjectDto, UpdateProjectSchema } from './dto/update-project';

/**
 * Controller para gerenciamento de projects
 * Implementa validação Zod em todos os endpoints
 */
@Controller('projects')
@UseGuards(JwtAuthGuard)
export class ProjectController {
  constructor(private readonly projectService: ProjectService) {}

  /**
   * POST /projects
   * Criar um novo project com validação Zod
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() body: any, @Req() req: any) {
    try {
      console.log(
        '🚀 ProjectController - Recebendo requisição para criar project',
      );
      console.log('📋 ProjectController - Body recebido:', body);
      console.log('👤 ProjectController - Request user:', req?.user);

      const validatedData = CreateProjectSchema.parse(body);
      console.log('✅ ProjectController - Dados validados:', validatedData);

      const userId = req?.user?.sub;
      console.log('👤 ProjectController - User ID extraído:', userId);

      if (!userId) {
        console.error(
          '❌ ProjectController - User ID não encontrado na requisição',
        );
        throw new BadRequestException('User ID não encontrado');
      }

      // Adicionar createdBy aos dados validados
      const projectData = {
        ...validatedData,
        createdBy: userId,
      };

      console.log('🚀 ProjectController - Chamando service para criar project');
      const result = await this.projectService.create(projectData);
      console.log(
        '✅ ProjectController - Project criado com sucesso:',
        result.id,
      );

      return result;
    } catch (error) {
      console.error('❌ ProjectController - Erro ao criar project:', error);
      if (error instanceof ZodError) {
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

  /**
   * GET /projects
   * Listar todos os projects com filtros opcionais
   */
  @Get()
  async findAll(@Query() query: ModelQuery<'Project'>) {
    console.log('📋 ProjectController - Listando projects com query:', query);
    return this.projectService.findAll(query);
  }

  /**
   * GET /projects/count
   * Contar total de projects
   */
  @Get('count')
  async count(@Query() query: ModelQuery<'Project'>) {
    console.log('🔢 ProjectController - Contando projects com query:', query);
    return this.projectService.count(query);
  }

  /**
   * GET /projects/:id
   * Buscar project por ID
   */
  @Get(':id')
  async findOne(
    @Param(new ZodValidationPipe(ProjectIdSchema)) params: ProjectIdDto,
  ) {
    console.log('🔍 ProjectController - Buscando project por ID:', params.id);
    return this.projectService.findOne(params.id);
  }

  /**
   * GET /projects/name/:name
   * Buscar project por nome
   */
  @Get('name/:name')
  async findByName(
    @Param(new ZodValidationPipe(ProjectNameSchema)) params: ProjectNameDto,
  ) {
    console.log(
      '🔍 ProjectController - Buscando project por nome:',
      params.name,
    );
    return this.projectService.findByName(params.name);
  }

  /**
   * PATCH /projects/:id
   * Atualizar project
   */
  @Patch(':id')
  async update(
    @Param(new ZodValidationPipe(ProjectIdSchema)) params: ProjectIdDto,
    @Body(new ZodValidationPipe(UpdateProjectSchema))
    updateProjectDto: UpdateProjectDto,
  ) {
    console.log('✏️ ProjectController - Atualizando project:', params.id);
    return this.projectService.update(params.id, updateProjectDto);
  }

  /**
   * DELETE /projects/:id
   * Remover project (soft delete)
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @Param(new ZodValidationPipe(ProjectIdSchema)) params: ProjectIdDto,
  ) {
    console.log('🗑️ ProjectController - Removendo project:', params.id);
    return this.projectService.remove(params.id);
  }
}
