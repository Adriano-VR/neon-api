import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateSquadDto } from './dto/create-squad.dto';
import { UpdateSquadDto } from './dto/update-squad.dto';
import { Squad, Profile } from '@prisma/client';
import { QueryParserService } from '../../query-parser/query-parser.service';
import { ModelQuery } from '../../types/infTypes';
import { PlanLimitsService } from '../../common/services/plan-limits.service';
import { PlanAction } from '../../common/types/plan-limits.types';

@Injectable()
export class SquadService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly queryParserService: QueryParserService,
    private readonly planLimitsService: PlanLimitsService,
  ) {}

  async create(createSquadDto: CreateSquadDto, userId: string): Promise<Squad> {
    console.log('🎯 [SquadService] Criando squad com dados:', createSquadDto);

    // Verificar se o usuário tem acesso ao workspace
    const workspaceMember = await this.prisma.workspaceMember.findFirst({
      where: {
        profileId: userId,
        workspaceId: createSquadDto.workspaceId,
        status: 'ACTIVE',
      },
    });

    if (!workspaceMember) {
      console.log('❌ [SquadService] Usuário não tem acesso ao workspace');
      throw new ForbiddenException('Você não tem acesso a este workspace');
    }

    // 🔒 Verificar limites do plano antes de criar o squad
    console.log(
      '🔒 [SquadService] Verificando limites do plano para criação de squad',
    );
    const planCheck = await this.planLimitsService.checkPlanLimits(
      createSquadDto.workspaceId,
      PlanAction.SQUAD_CREATION,
    );

    if (!planCheck.allowed) {
      console.log(
        '❌ [SquadService] Limite de squads atingido para este plano',
      );
      console.log(
        `📊 [SquadService] Uso atual: ${planCheck.currentUsage}/${planCheck.limit}`,
      );
      console.log(`📈 [SquadService] Plano atual: ${planCheck.currentPlan}`);
      console.log(
        `🚀 [SquadService] Plano sugerido: ${planCheck.suggestedPlan}`,
      );

      throw new BadRequestException({
        message: planCheck.message,
        errorCode: planCheck.errorCode,
        currentUsage: planCheck.currentUsage,
        limit: planCheck.limit,
        currentPlan: planCheck.currentPlan,
        suggestedPlan: planCheck.suggestedPlan,
        usagePercentage: planCheck.usagePercentage,
      });
    }

    console.log(
      '✅ [SquadService] Limite de squads permitido:',
      planCheck.currentUsage + 1,
      '/',
      planCheck.limit,
    );

    const squad = await this.prisma.squad.create({
      data: {
        ...createSquadDto,
        status: createSquadDto.status as any || 'ACTIVE',
        createdById: userId,
      },
      include: {
        workspace: true,
        createdBy: true,
        model: true,
        reasoningModel: true,
        agents: {
          include: {
            model: {
              include: {
                provider: true,
              },
            },
            tags: true,
          },
        },
      },
    });

    console.log('✅ [SquadService] Squad criado com sucesso:', squad.id);
    return squad;
  }

  async findAll(
    query?: ModelQuery<'Squad'>,
  ): Promise<Squad[] | { data: Squad[]; count: number }> {
    console.log('🎯 [SquadService] Buscando squads com query:', query);

    try {
      const parsedQuery = this.queryParserService.parseQuery(query);
      console.log('🔍 [SquadService] Query parseada:', parsedQuery);

      const squads = await this.prisma.squad.findMany(parsedQuery);
      console.log('✅ [SquadService] Squads encontrados:', squads.length);

      return squads;
    } catch (error) {
      console.error('❌ [SquadService] Erro ao buscar squads:', error);
      throw error;
    }
  }

  async findPublic(query: any): Promise<Squad[]> {
    console.log('🔍 SquadService - Buscando squads públicos para marketplace');
    console.log('📋 SquadService - Query recebida:', query);

    // Buscar apenas squads publicados e que são templates
    const where: any = {
      marketplaceStatus: 'PUBLISHED',
      is_template: true,
    };

    // Adicionar filtros de categoria se especificado
    if (query.category) {
      where.category = query.category;
    }

    // Adicionar busca por nome se especificado
    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { description: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const squads = await this.prisma.squad.findMany({
      where,
      include: {
        pricing: true,
        workspace: {
          select: {
            id: true,
            name: true,
          },
        },
        model: {
          select: {
            id: true,
            name: true,
          },
        },
        reasoningModel: {
          select: {
            id: true,
            name: true,
          },
        },
        agents: {
          select: {
            id: true,
            name: true,
            description: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    console.log('✅ SquadService - Squads públicos encontrados:', squads.length);
    return squads;
  }

  async findAllByWorkspace(workspaceId: string): Promise<Squad[]> {
    console.log('🎯 [SquadService] Buscando squads do workspace:', workspaceId);

    try {
      // Primeiro, verificar se existem squads no banco
      console.log('🔍 [SquadService] Verificando total de squads no banco...');
      const totalSquads = await this.prisma.squad.count();
      console.log('📊 [SquadService] Total de squads no banco:', totalSquads);

      // Verificar se o workspace existe
      console.log('🔍 [SquadService] Verificando se o workspace existe...');
      const workspace = await this.prisma.workspace.findUnique({
        where: { id: workspaceId },
      });
      console.log(
        '🏢 [SquadService] Workspace encontrado:',
        workspace?.name || 'não encontrado',
      );

      // Buscar todos os squads para debug
      console.log('🔍 [SquadService] Buscando todos os squads...');
      const allSquads = await this.prisma.squad.findMany({
        select: {
          id: true,
          name: true,
          workspaceId: true,
        },
      });
      console.log('📋 [SquadService] Todos os squads:', allSquads);

      // Buscar squads do workspace específico
      console.log(
        '🔍 [SquadService] Buscando squads do workspace específico...',
      );
      const squads = await this.prisma.squad.findMany({
        where: {
          workspaceId: workspaceId,
        },
        select: {
          id: true,
          name: true,
          description: true,
          workspaceId: true,
          mode: true,
          status: true,
          isActive: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      console.log('✅ [SquadService] Squads encontrados:', squads.length);
      return squads as Squad[];
    } catch (error) {
      console.error('❌ [SquadService] Erro ao buscar squads:', error);
      console.error('❌ [SquadService] Stack trace:', error.stack);

      // Em caso de erro, retornar array vazio
      console.log('⚠️ [SquadService] Retornando array vazio devido ao erro');
      return [];
    }
  }

  async findOne(id: string, userId: string): Promise<Squad> {
    console.log('🎯 [SquadService] Buscando squad:', id);

    const squad = await this.prisma.squad.findFirst({
      where: {
        id,
        deletedAt: null,
        workspace: {
          members: {
            some: {
              profileId: userId,
              status: 'ACTIVE',
            },
          },
        },
      },
      include: {
        workspace: true,
        createdBy: true,
        model: true,
        reasoningModel: true,
        agents: {
          include: {
            model: {
              include: {
                provider: true,
              },
            },
            tags: true,
            tools: true,
          },
        },
      },
    });

    if (!squad) {
      console.log('❌ [SquadService] Squad não encontrado');
      throw new NotFoundException('Squad não encontrado');
    }

    console.log('✅ [SquadService] Squad encontrado:', squad.name);
    return squad;
  }

  async update(
    id: string,
    updateSquadDto: UpdateSquadDto,
    userId: string,
  ): Promise<Squad> {
    console.log('🎯 [SquadService] Atualizando squad:', id);

    // Verificar se o squad existe e se o usuário tem acesso
    const existingSquad = await this.findOne(id, userId);

    const squad = await this.prisma.squad.update({
      where: { id },
      data: {
        ...updateSquadDto,
        status: updateSquadDto.status as any,
      },
      include: {
        workspace: true,
        createdBy: true,
        model: true,
        reasoningModel: true,
        agents: {
          include: {
            model: {
              include: {
                provider: true,
              },
            },
            tags: true,
          },
        },
      },
    });

    console.log('✅ [SquadService] Squad atualizado com sucesso:', squad.name);
    return squad;
  }

  async remove(id: string, userId: string): Promise<void> {
    console.log('🎯 [SquadService] Deletando squad:', id);

    // Verificar se o squad existe e se o usuário tem acesso
    await this.findOne(id, userId);

    await this.prisma.squad.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        isActive: false,
      },
    });

    console.log('✅ [SquadService] Squad deletado com sucesso');
  }

  async addAgents(
    id: string,
    agentIds: string[],
    userId: string,
  ): Promise<Squad> {
    console.log(
      '🎯 [SquadService] Adicionando agentes ao squad:',
      id,
      agentIds,
    );

    // Verificar se o squad existe e se o usuário tem acesso
    const squad = await this.findOne(id, userId);

    // Verificar se os agentes existem e pertencem ao mesmo workspace
    const agents = await this.prisma.agent.findMany({
      where: {
        id: { in: agentIds },
        workspaceId: squad.workspaceId,
        deletedAt: null,
      },
    });

    if (agents.length !== agentIds.length) {
      console.log('❌ [SquadService] Alguns agentes não foram encontrados');
      throw new NotFoundException('Alguns agentes não foram encontrados');
    }

    // Atualizar os agentes para pertencer ao squad
    await this.prisma.agent.updateMany({
      where: {
        id: { in: agentIds },
      },
      data: {
        squadId: id,
      },
    });

    // Retornar o squad atualizado
    const updatedSquad = await this.findOne(id, userId);
    console.log('✅ [SquadService] Agentes adicionados com sucesso');
    return updatedSquad;
  }

  async removeAgent(
    id: string,
    agentId: string,
    userId: string,
  ): Promise<Squad> {
    console.log('🎯 [SquadService] Removendo agente do squad:', id, agentId);

    // Verificar se o squad existe e se o usuário tem acesso
    await this.findOne(id, userId);

    // Verificar se o agente pertence ao squad
    const agent = await this.prisma.agent.findFirst({
      where: {
        id: agentId,
        squadId: id,
        deletedAt: null,
      },
    });

    if (!agent) {
      console.log('❌ [SquadService] Agente não encontrado no squad');
      throw new NotFoundException('Agente não encontrado no squad');
    }

    // Remover o agente do squad
    await this.prisma.agent.update({
      where: { id: agentId },
      data: {
        squadId: null,
      },
    });

    // Retornar o squad atualizado
    const updatedSquad = await this.findOne(id, userId);
    console.log('✅ [SquadService] Agente removido com sucesso');
    return updatedSquad;
  }

  async getAvailableAgents(
    workspaceId: string,
    userId: string,
  ): Promise<any[]> {
    console.log(
      '🎯 [SquadService] Buscando agentes disponíveis para o workspace:',
      workspaceId,
    );

    // Verificar se o usuário tem acesso ao workspace
    const workspaceMember = await this.prisma.workspaceMember.findFirst({
      where: {
        profileId: userId,
        workspaceId,
        status: 'ACTIVE',
      },
    });

    if (!workspaceMember) {
      console.log('❌ [SquadService] Usuário não tem acesso ao workspace');
      throw new ForbiddenException('Você não tem acesso a este workspace');
    }

    const agents = await this.prisma.agent.findMany({
      where: {
        workspaceId,
        deletedAt: null,
        squadId: null, // Apenas agentes que não pertencem a nenhum squad
      },
      include: {
        model: {
          include: {
            provider: true,
          },
        },
        tags: true,
      },
      orderBy: {
        name: 'asc',
      },
    });

    console.log(
      '✅ [SquadService] Agentes disponíveis encontrados:',
      agents.length,
    );
    return agents;
  }

  async getAvailableModels(): Promise<any[]> {
    console.log('🎯 [SquadService] Buscando modelos disponíveis');

    const models = await this.prisma.model.findMany({
      where: {
        isActive: true,
        status: 'published',
      },
      include: {
        provider: true,
      },
      orderBy: {
        name: 'asc',
      },
    });

    console.log('✅ [SquadService] Modelos encontrados:', models.length);
    return models;
  }
}
