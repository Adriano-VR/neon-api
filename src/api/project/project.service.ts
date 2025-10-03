import { Injectable, NotFoundException } from '@nestjs/common';
import { Project } from 'prisma/types';
import { QueryParserService } from 'src/query-parser/query-parser.service';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { ModelQuery } from 'src/types/infTypes';
import { CreateProjectDto } from './dto/create-project';
import { UpdateProjectDto } from './dto/update-project';

@Injectable()
export class ProjectService {
  constructor(
    private readonly projectRepository: GenericRepositoryMethod<Project>,
    private readonly queryParserService: QueryParserService,
  ) {}

  async create(createProjectDto: CreateProjectDto): Promise<Project> {
    console.log(
      '🚀 ProjectService - Iniciando criação do project:',
      createProjectDto,
    );

    try {
      const project = await this.projectRepository.create(createProjectDto);
      console.log(
        '✅ ProjectService - Project criado com sucesso:',
        project.id,
      );
      return project;
    } catch (error) {
      console.error('❌ ProjectService - Erro ao criar project:', error);
      throw error;
    }
  }

  async findAll(
    query: ModelQuery<'Project'>,
  ): Promise<Project[] | { data: Project[]; count: number }> {
    console.log('📋 ProjectService - Buscando projects com query:', query);

    try {
      const parsedQuery = this.queryParserService.parseQuery(query);
      const result = await this.projectRepository.findWithQuery(parsedQuery);

      console.log(
        '✅ ProjectService - Projects encontrados:',
        Array.isArray(result) ? result.length : result.data.length,
      );
      return result;
    } catch (error) {
      console.error('❌ ProjectService - Erro ao buscar projects:', error);
      throw error;
    }
  }

  async count(query: ModelQuery<'Project'>): Promise<number> {
    console.log('🔢 ProjectService - Contando projects com query:', query);

    try {
      const parsedQuery = this.queryParserService.parseQuery(query);
      const count = await this.projectRepository.count(parsedQuery);
      console.log('✅ ProjectService - Total de projects:', count);
      return count;
    } catch (error) {
      console.error('❌ ProjectService - Erro ao contar projects:', error);
      throw error;
    }
  }

  async findOne(id: string): Promise<Project> {
    console.log('🔍 ProjectService - Buscando project por ID:', id);

    try {
      const project = await this.projectRepository.findById(id);
      if (!project) {
        console.log('❌ ProjectService - Project não encontrado:', id);
        throw new NotFoundException(`Project com ID ${id} não encontrado`);
      }
      console.log('✅ ProjectService - Project encontrado:', project.id);
      return project;
    } catch (error) {
      console.error('❌ ProjectService - Erro ao buscar project:', error);
      throw error;
    }
  }

  async findByName(name: string): Promise<Project> {
    console.log('🔍 ProjectService - Buscando project por nome:', name);

    try {
      const project = await this.projectRepository.findOne({ name });
      if (!project) {
        console.log(
          '❌ ProjectService - Project não encontrado por nome:',
          name,
        );
        throw new NotFoundException(`Project com nome ${name} não encontrado`);
      }
      console.log(
        '✅ ProjectService - Project encontrado por nome:',
        project.id,
      );
      return project;
    } catch (error) {
      console.error(
        '❌ ProjectService - Erro ao buscar project por nome:',
        error,
      );
      throw error;
    }
  }

  async update(
    id: string,
    updateProjectDto: UpdateProjectDto,
  ): Promise<Project> {
    console.log('✏️ ProjectService - Atualizando project:', id);

    try {
      const project = await this.projectRepository.update(id, updateProjectDto);
      console.log(
        '✅ ProjectService - Project atualizado com sucesso:',
        project.id,
      );
      return project;
    } catch (error) {
      console.error('❌ ProjectService - Erro ao atualizar project:', error);
      throw error;
    }
  }

  async remove(id: string): Promise<void> {
    console.log('🗑️ ProjectService - Removendo project:', id);

    try {
      await this.projectRepository.delete(id);
      console.log('✅ ProjectService - Project removido com sucesso:', id);
    } catch (error) {
      console.error('❌ ProjectService - Erro ao remover project:', error);
      throw error;
    }
  }
}
