import { Injectable, NotFoundException } from '@nestjs/common';
import { ProjectStage } from 'prisma/types';
import { QueryParserService } from 'src/query-parser/query-parser.service';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { ModelQuery } from 'src/types/infTypes';
import { CreateProjectStageDto } from './dto/create-project-stage';
import { UpdateProjectStageDto } from './dto/update-project-stage';

@Injectable()
export class ProjectStageService {
  constructor(
    private readonly projectStageRepository: GenericRepositoryMethod<ProjectStage>,
    private readonly queryParserService: QueryParserService,
  ) {}

  async create(
    createProjectStageDto: CreateProjectStageDto,
  ): Promise<ProjectStage> {
    console.log(
      '🚀 ProjectStageService - Iniciando criação do project stage:',
      createProjectStageDto,
    );

    try {
      const projectStage = await this.projectStageRepository.create(
        createProjectStageDto,
      );
      console.log(
        '✅ ProjectStageService - Project stage criado com sucesso:',
        projectStage.id,
      );
      return projectStage;
    } catch (error) {
      console.error(
        '❌ ProjectStageService - Erro ao criar project stage:',
        error,
      );
      throw error;
    }
  }

  async findAll(
    query: ModelQuery<'ProjectStage'>,
  ): Promise<ProjectStage[] | { data: ProjectStage[]; count: number }> {
    console.log(
      '📋 ProjectStageService - Buscando project stages com query:',
      query,
    );

    try {
      const parsedQuery = this.queryParserService.parseQuery(query);
      const result =
        await this.projectStageRepository.findWithQuery(parsedQuery);

      console.log(
        '✅ ProjectStageService - Project stages encontrados:',
        Array.isArray(result) ? result.length : result.data.length,
      );
      return result;
    } catch (error) {
      console.error(
        '❌ ProjectStageService - Erro ao buscar project stages:',
        error,
      );
      throw error;
    }
  }

  async count(query: ModelQuery<'ProjectStage'>): Promise<number> {
    console.log(
      '🔢 ProjectStageService - Contando project stages com query:',
      query,
    );

    try {
      const parsedQuery = this.queryParserService.parseQuery(query);
      const count = await this.projectStageRepository.count(parsedQuery);
      console.log('✅ ProjectStageService - Total de project stages:', count);
      return count;
    } catch (error) {
      console.error(
        '❌ ProjectStageService - Erro ao contar project stages:',
        error,
      );
      throw error;
    }
  }

  async findOne(id: string): Promise<ProjectStage> {
    console.log('🔍 ProjectStageService - Buscando project stage por ID:', id);

    try {
      const projectStage = await this.projectStageRepository.findById(id);
      if (!projectStage) {
        console.log(
          '❌ ProjectStageService - Project stage não encontrado:',
          id,
        );
        throw new NotFoundException(
          `Project Stage com ID ${id} não encontrado`,
        );
      }
      console.log(
        '✅ ProjectStageService - Project stage encontrado:',
        projectStage.id,
      );
      return projectStage;
    } catch (error) {
      console.error(
        '❌ ProjectStageService - Erro ao buscar project stage:',
        error,
      );
      throw error;
    }
  }

  async findByName(name: string): Promise<ProjectStage> {
    console.log(
      '🔍 ProjectStageService - Buscando project stage por nome:',
      name,
    );

    try {
      const projectStage = await this.projectStageRepository.findOne({
        name,
      });
      if (!projectStage) {
        console.log(
          '❌ ProjectStageService - Project stage não encontrado por nome:',
          name,
        );
        throw new NotFoundException(
          `Project Stage com nome ${name} não encontrado`,
        );
      }
      console.log(
        '✅ ProjectStageService - Project stage encontrado por nome:',
        projectStage.id,
      );
      return projectStage;
    } catch (error) {
      console.error(
        '❌ ProjectStageService - Erro ao buscar project stage por nome:',
        error,
      );
      throw error;
    }
  }

  async update(
    id: string,
    updateProjectStageDto: UpdateProjectStageDto,
  ): Promise<ProjectStage> {
    console.log('✏️ ProjectStageService - Atualizando project stage:', id);

    try {
      const projectStage = await this.projectStageRepository.update(
        id,
        updateProjectStageDto,
      );
      console.log(
        '✅ ProjectStageService - Project stage atualizado com sucesso:',
        projectStage.id,
      );
      return projectStage;
    } catch (error) {
      console.error(
        '❌ ProjectStageService - Erro ao atualizar project stage:',
        error,
      );
      throw error;
    }
  }

  async remove(id: string): Promise<void> {
    console.log('🗑️ ProjectStageService - Removendo project stage:', id);

    try {
      await this.projectStageRepository.delete(id);
      console.log(
        '✅ ProjectStageService - Project stage removido com sucesso:',
        id,
      );
    } catch (error) {
      console.error(
        '❌ ProjectStageService - Erro ao remover project stage:',
        error,
      );
      throw error;
    }
  }
}
