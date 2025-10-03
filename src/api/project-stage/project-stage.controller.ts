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
} from '@nestjs/common';
import { ZodValidationPipe } from 'nestjs-zod';
import { ModelQuery } from 'src/types/infTypes';
import { ProjectStageService } from './project-stage.service';
import {
  CreateProjectStageDto,
  CreateProjectStageSchema,
} from './dto/create-project-stage';
import {
  ProjectStageIdDto,
  ProjectStageIdSchema,
  ProjectStageNameDto,
  ProjectStageNameSchema,
} from './dto/params-project-stage';
import {
  UpdateProjectStageDto,
  UpdateProjectStageSchema,
} from './dto/update-project-stage';

/**
 * Controller para gerenciamento de project stages
 * Implementa validação Zod em todos os endpoints
 */
@Controller('project-stages')
export class ProjectStageController {
  constructor(private readonly projectStageService: ProjectStageService) {}

  /**
   * POST /project-stages
   * Criar um novo project stage com validação Zod
   */
  @Post()
  async create(
    @Body(new ZodValidationPipe(CreateProjectStageSchema))
    createProjectStageDto: CreateProjectStageDto,
  ) {
    return this.projectStageService.create(createProjectStageDto);
  }

  /**
   * GET /project-stages
   * Listar todos os project stages com filtros opcionais
   */
  @Get()
  async findAll(@Query() query: ModelQuery<'ProjectStage'>) {
    console.log(
      '📋 ProjectStageController - Listando project stages com query:',
      query,
    );
    return this.projectStageService.findAll(query);
  }

  /**
   * GET /project-stages/count
   * Contar total de project stages
   */
  @Get('count')
  async count(@Query() query: ModelQuery<'ProjectStage'>) {
    console.log(
      '🔢 ProjectStageController - Contando project stages com query:',
      query,
    );
    return this.projectStageService.count(query);
  }

  /**
   * GET /project-stages/:id
   * Buscar project stage por ID
   */
  @Get(':id')
  async findOne(
    @Param(new ZodValidationPipe(ProjectStageIdSchema))
    params: ProjectStageIdDto,
  ) {
    console.log(
      '🔍 ProjectStageController - Buscando project stage por ID:',
      params.id,
    );
    return this.projectStageService.findOne(params.id);
  }

  /**
   * GET /project-stages/name/:name
   * Buscar project stage por nome
   */
  @Get('name/:name')
  async findByName(
    @Param(new ZodValidationPipe(ProjectStageNameSchema))
    params: ProjectStageNameDto,
  ) {
    console.log(
      '🔍 ProjectStageController - Buscando project stage por nome:',
      params.name,
    );
    return this.projectStageService.findByName(params.name);
  }

  /**
   * PATCH /project-stages/:id
   * Atualizar project stage
   */
  @Patch(':id')
  async update(
    @Param(new ZodValidationPipe(ProjectStageIdSchema))
    params: ProjectStageIdDto,
    @Body(new ZodValidationPipe(UpdateProjectStageSchema))
    updateProjectStageDto: UpdateProjectStageDto,
  ) {
    console.log(
      '✏️ ProjectStageController - Atualizando project stage:',
      params.id,
    );
    return this.projectStageService.update(params.id, updateProjectStageDto);
  }

  /**
   * DELETE /project-stages/:id
   * Remover project stage (soft delete)
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @Param(new ZodValidationPipe(ProjectStageIdSchema))
    params: ProjectStageIdDto,
  ) {
    console.log(
      '🗑️ ProjectStageController - Removendo project stage:',
      params.id,
    );
    return this.projectStageService.remove(params.id);
  }
}
