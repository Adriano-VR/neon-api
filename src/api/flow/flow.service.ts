import { Injectable, NotFoundException } from '@nestjs/common';
import { Flow } from 'prisma/types';
import { PrismaService } from 'src/prisma/prisma.service';
import { QueryParserService } from 'src/query-parser/query-parser.service';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { ModelQuery } from 'src/types/infTypes';
import { CreateFlowDto } from './dto/create-flow';
import { UpdateFlowType } from './dto/update-flow';

@Injectable()
export class FlowService {
  constructor(
    private readonly flowRepository: GenericRepositoryMethod<Flow>,
    private readonly queryParserService: QueryParserService,
    private readonly prisma: PrismaService,
  ) {}

  async create(
    createFlowDto: CreateFlowDto,
    currentUserId: string,
  ): Promise<Flow> {
    console.log('🚀 FlowService - Iniciando criação de flow');
    console.log('📋 FlowService - Dados recebidos:', createFlowDto);
    console.log('👤 FlowService - User ID:', currentUserId);

    // Determinar workspaceId: usar o enviado ou o selecionado do usuário
    let targetWorkspaceId = createFlowDto.workspaceId;
    console.log('🏢 FlowService - WorkspaceId recebido:', targetWorkspaceId);

    if (!targetWorkspaceId) {
      console.log('🔍 FlowService - Buscando workspace selecionado do usuário');
      const user = await this.prisma.profile.findUnique({
        where: { id: currentUserId },
        select: { workspaceSelectedId: true },
      });

      console.log('👤 FlowService - Dados do usuário:', user);

      if (!user?.workspaceSelectedId) {
        console.log('❌ FlowService - Usuário não tem workspace selecionado');
        throw new NotFoundException(
          'Workspace não encontrado para o usuário atual',
        );
      }

      targetWorkspaceId = user.workspaceSelectedId;
      console.log(
        '✅ FlowService - Usando workspace selecionado:',
        targetWorkspaceId,
      );
    } else {
      console.log(
        '🔍 FlowService - Validando se workspace existe:',
        targetWorkspaceId,
      );
      // Validar se o workspace existe
      const workspaceExists = await this.prisma.workspace.findUnique({
        where: { id: targetWorkspaceId },
        select: { id: true },
      });

      console.log('🏢 FlowService - Workspace encontrado:', workspaceExists);

      if (!workspaceExists) {
        console.log(
          '❌ FlowService - Workspace não existe:',
          targetWorkspaceId,
        );
        throw new NotFoundException('Workspace informado não existe');
      }
    }

    console.log('🔍 FlowService - Validando se usuário é membro do workspace');
    // Validar se o usuário é membro do workspace
    const membership = await this.prisma.workspaceMember.findFirst({
      where: {
        profileId: currentUserId,
        workspaceId: targetWorkspaceId,
      },
      select: { id: true },
    });

    console.log('👥 FlowService - Membership encontrado:', membership);

    if (!membership) {
      console.log('❌ FlowService - Usuário não é membro do workspace');
      throw new NotFoundException(
        'Usuário não pertence ao workspace informado',
      );
    }

    console.log('✅ FlowService - Criando flow no repositório');

    const flowData = {
      ...createFlowDto,
      workspaceId: targetWorkspaceId,
    };

    console.log('📦 FlowService - Dados para criação:', flowData);

    try {
      const result = await this.flowRepository.create(flowData);
      console.log('✅ FlowService - Flow criado com sucesso:', result.id);

      // Sincronizar definition se existir
      if (createFlowDto.definition) {
        console.log(
          '🔄 FlowService - Sincronizando definition do novo flow...',
        );
        await this.syncDefinitionWithNodesAndEdges(
          result.id,
          createFlowDto.definition,
        );
      }

      return result;
    } catch (error) {
      console.error('❌ FlowService - Erro no repositório:', error);
      throw error;
    }
  }

  async findAll(
    query: ModelQuery<'Flow'>,
  ): Promise<Flow[] | { data: Flow[]; count: number }> {
    const parsedQuery = this.queryParserService.parseQuery(query);
    return this.flowRepository.findWithQuery(parsedQuery);
  }

  /**
   * Busca flows com estatísticas
   */
  async findAllWithStats(
    query: ModelQuery<'Flow'>,
  ): Promise<
    (Flow & { _count: { nodes: number; edges: number; threads: number } })[]
  > {
    const flows = await this.prisma.flow.findMany({
      where: {
        // Adicionar filtros baseados na query se necessário
      },
      include: {
        workspace: true,
        _count: {
          select: {
            nodes: true,
            edges: true,
            threads: true,
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    return flows;
  }

  async findOne(id: string): Promise<Flow> {
    const flow = await this.flowRepository.findById(id);
    if (!flow) {
      throw new NotFoundException(`Flow com ID ${id} não encontrado`);
    }
    return flow;
  }

  /**
   * Busca flow com nodes e edges incluídos
   */
  async findOneWithNodesAndEdges(
    id: string,
  ): Promise<Flow & { nodes: any[]; edges: any[] }> {
    const flow = await this.prisma.flow.findUnique({
      where: { id },
      include: {
        nodes: {
          include: {
            edgesFrom: true,
            edgesTo: true,
          },
        },
        edges: {
          include: {
            source: true,
            target: true,
          },
        },
        workspace: true,
        threads: {
          where: { type: 'GENERIC' },
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
    });

    if (!flow) {
      throw new NotFoundException(`Flow com ID ${id} não encontrado`);
    }

    return flow;
  }

  async update(id: string, updateFlowDto: UpdateFlowType): Promise<Flow> {
    // Verificar se o flow existe
    await this.findOne(id);

    console.log('🚀 FlowService - Atualizando flow:', id, updateFlowDto);

    // Se tem definition, sincronizar nodes/edges
    if (updateFlowDto.definition) {
      console.log(
        '🔄 FlowService - Sincronizando definition com nodes/edges...',
      );
      await this.syncDefinitionWithNodesAndEdges(id, updateFlowDto.definition);
    }

    // Atualizar o flow
    return this.flowRepository.update(id, updateFlowDto);
  }

  /**
   * Sincroniza definition com nodes/edges usando delete + recreate
   */
  private async syncDefinitionWithNodesAndEdges(
    flowId: string,
    definition: any,
  ): Promise<void> {
    const { nodes = [], edges = [] } = definition;

    console.log(
      `🔄 Sincronizando ${nodes.length} nodes e ${edges.length} edges para flow ${flowId}`,
    );

    try {
      // Usar transação para garantir consistência
      await this.prisma.$transaction(async (tx) => {
        // 1. Deletar todos os edges existentes (devem ser deletados antes dos nodes)
        console.log('🗑️ Deletando edges existentes...');
        await tx.edge.deleteMany({
          where: { flowId },
        });

        // 2. Deletar todos os nodes existentes
        console.log('🗑️ Deletando nodes existentes...');
        await tx.node.deleteMany({
          where: { flowId },
        });

        // 3. Criar novos nodes
        console.log('➕ Criando novos nodes...');
        for (const nodeData of nodes) {
          await tx.node.create({
            data: {
              id: nodeData.id, // Usar ID do definition
              type: nodeData.type,
              data: {
                ...nodeData,
                id: undefined,
                type: undefined,
              },
              flowId,
            },
          });
        }

        // 4. Criar novos edges
        console.log('➕ Criando novos edges...');
        for (const edgeData of edges) {
          await tx.edge.create({
            data: {
              id: edgeData.id, // Usar ID do definition
              sourceId: edgeData.source,
              targetId: edgeData.target,
              flowId,
              type: edgeData.type || 'smoothstep',
              animated: edgeData.animated || true,
              style: edgeData.style || { stroke: '#64748b', strokeWidth: 2 },
              markerEnd: edgeData.markerEnd || {
                type: 'arrowclosed',
                color: '#64748b',
                width: 20,
                height: 20,
              },
              label: edgeData.label,
              labelStyle: edgeData.labelStyle,
              labelBgStyle: edgeData.labelBgStyle,
              labelBgPadding: edgeData.labelBgPadding,
              labelBgBorderRadius: edgeData.labelBgBorderRadius || 4,
            },
          });
        }
      });

      console.log(
        `✅ Sincronização concluída: ${nodes.length} nodes e ${edges.length} edges`,
      );
    } catch (error) {
      console.error('❌ Erro na sincronização:', error);
      throw new Error(`Falha ao sincronizar definition: ${error.message}`);
    }
  }

  async remove(id: string): Promise<Flow> {
    // Verificar se o flow existe
    await this.findOne(id);
    return this.flowRepository.hardDelete(id);
  }

  async hardDelete(id: string): Promise<Flow> {
    // Verificar se o flow existe
    await this.findOne(id);
    return this.flowRepository.delete(id);
  }

  async count(query?: ModelQuery<'Flow'>): Promise<number> {
    const parsedQuery = this.queryParserService.parseQuery(query);

    console.log(query, 'ORIGINAL QUERY - COUNT - FLOW');
    console.log(parsedQuery, 'PARSED QUERY - COUNT - FLOW');
    return this.flowRepository.count(parsedQuery);
  }

  async exists(where: any): Promise<boolean> {
    return this.flowRepository.exists(where);
  }

  /**
   * Busca estatísticas detalhadas de um flow
   */
  async getFlowStats(id: string): Promise<any> {
    const flow = await this.prisma.flow.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            nodes: true,
            edges: true,
            threads: true,
          },
        },
        threads: {
          where: { type: 'GENERIC' },
          select: {
            status: true,
            duration: true,
            createdAt: true,
          },
          orderBy: { createdAt: 'desc' },
          take: 100,
        },
      },
    });

    if (!flow) {
      throw new NotFoundException(`Flow com ID ${id} não encontrado`);
    }

    // Calcular estatísticas
    const totalExecutions = (flow as any)._count.threads;
    const completedExecutions = (flow as any).threads.filter(
      (t: any) => t.status === 'COMPLETED',
    ).length;
    const failedExecutions = (flow as any).threads.filter(
      (t: any) => t.status === 'FAILED',
    ).length;
    const avgDuration =
      (flow as any).threads.length > 0
        ? (flow as any).threads.reduce((sum: number, t: any) => sum + (t.duration || 0), 0) /
          (flow as any).threads.length
        : 0;

    return {
      flowId: flow.id,
      flowName: flow.name,
      nodes: (flow as any)._count.nodes,
      edges: (flow as any)._count.edges,
      totalExecutions,
      completedExecutions,
      failedExecutions,
      successRate:
        totalExecutions > 0 ? (completedExecutions / totalExecutions) * 100 : 0,
      averageDuration: avgDuration,
      lastExecution: (flow as any).threads[0]?.createdAt || null,
    };
  }

  /**
   * Alternar status do flow
   * @param id ID do flow
   * @returns Flow atualizado
   */
  async toggleStatus(id: string): Promise<Flow> {
    console.log('🔄 FlowService - Alternando status do flow:', id);

    // Buscar o flow atual
    const currentFlow = await this.flowRepository.findById(id);
    if (!currentFlow) {
      console.log('❌ FlowService - Flow não encontrado:', id);
      throw new NotFoundException('Flow não encontrado');
    }

    // Alternar o status entre active e inactive
    const newStatus = currentFlow.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    console.log(
      '🔄 FlowService - Status atual:',
      currentFlow.status,
      '-> Novo status:',
      newStatus,
    );

    // Atualizar o flow
    const updatedFlow = await this.flowRepository.update(id, {
      status: newStatus,
    });

    console.log(
      '✅ FlowService - Status alternado com sucesso:',
      updatedFlow.status,
    );
    return updatedFlow;
  }
}
