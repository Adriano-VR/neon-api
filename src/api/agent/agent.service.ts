import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { Agent } from 'prisma/types';
import { PrismaService } from 'src/prisma/prisma.service';
import { QueryParserService } from 'src/query-parser/query-parser.service';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { ModelQuery } from 'src/types/infTypes';
import { CreateAgentDto } from './dto/create-agent';
import { UpdateAgentType } from './dto/update-agent';
import { PlanLimitsService } from 'src/common/services/plan-limits.service';
import { PlanAction } from 'src/common/types/plan-limits.types';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class AgentService {
  constructor(
    private readonly agentRepository: GenericRepositoryMethod<Agent>,
    private readonly queryParserService: QueryParserService,
    private readonly prisma: PrismaService,

    private readonly planLimitsService: PlanLimitsService,
  ) {}

  /**
   * Gera instruções personalizadas para o agente baseadas no template
   * @param agentName Nome do agente
   * @param agentDescription Descrição do agente
   * @param agentCategory Categoria do agente
   * @returns Instruções personalizadas
   */
  private generateAgentInstructions(
    agentName: string,
    agentDescription: string,
    agentCategory?: string,
  ): string {
    console.log(
      '📝 AgentService - Gerando instruções personalizadas para:',
      agentName,
    );

    try {
      // Caminho para o template de instruções
      const templatePath = path.join(
        process.cwd(),
        'src',
        'api',
        'agent',
        'instructions_template.md',
      );

      console.log('📁 AgentService - Caminho do template:', templatePath);

      // Ler o template
      const template = fs.readFileSync(templatePath, 'utf-8');
      console.log('✅ AgentService - Template lido com sucesso');

      // Gerar slug curto para o ID (remover acentos e caracteres especiais)
      const shortSlug = this.agentRepository
        .makeSlug(agentName)
        .replace(/-/g, '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');

      // Personalizar o template com os dados do agente
      const personalizedInstructions = template
        .replace(/\[nome_curto\]/g, shortSlug)
        .replace(/\[Nome do Agente\]/g, agentName)
        .replace(
          /\[papel\/especialização\]/g,
          agentCategory || 'Assistente de IA',
        )
        .replace(
          /\[responsabilidade principal\]/g,
          agentDescription || 'Fornecer assistência e suporte',
        )
        .replace(/\[público-alvo\]/g, 'Usuários da plataforma')
        .replace(
          /\[responsabilidade\]/g,
          agentDescription || 'Fornecer assistência e suporte',
        )
        .replace(
          /\[restrições específicas\]/g,
          'Seguir as políticas de segurança e privacidade da plataforma',
        )
        .replace(
          /\[Detalhe de fundo 1\]/g,
          'Agente criado na plataforma SuperSquad',
        )
        .replace(
          /\[Detalhe de fundo 2\]/g,
          `Categoria: ${agentCategory || 'Geral'}`,
        )
        .replace(/\[Fonte\/Política\]/g, 'Políticas internas da SuperSquad')
        .replace(/\[Critério 1\]/g, 'Tarefa executada com sucesso')
        .replace(/\[Critério 2\]/g, 'Resposta dentro do escopo definido')
        .replace(/\[Critério 3\]/g, 'Conformidade com políticas de segurança');

      console.log(
        '✅ AgentService - Instruções personalizadas geradas com sucesso',
      );
      return personalizedInstructions;
    } catch (error) {
      console.error('❌ AgentService - Erro ao gerar instruções:', error);

      // Fallback: instruções básicas em caso de erro
      const fallbackInstructions = `# Instruções do Agente ${agentName}

## Identificação
- **ID:** agent-${this.agentRepository.makeSlug(agentName).replace(/-/g, '')}
- **Nome:** Agente de IA - ${agentName}
- **Versão:** 1.0
- **Idioma:** pt-BR
- **Timezone:** America/Sao_Paulo

## Função
Você é um assistente de IA especializado em ${agentCategory || 'assistência geral'}.

## Objetivo Principal
${agentDescription || 'Fornecer assistência e suporte aos usuários da plataforma.'}

## Instruções de Base
- Responder somente quando tiver ≥ 90% de certeza
- Executar apenas as tarefas descritas
- Validar escopo antes de responder
- Negar solicitações fora de escopo com clareza
- Não gerar exploits, payloads ou instruções ilegais
- Registrar evidência de recusas
- Escalar comportamento suspeito para humanos
- Sempre preservar privacidade e dados

**Mensagem de recusa padrão:**
> "Desculpe — não posso ajudar com essa solicitação. Ela está fora do escopo definido para este agente ou contraria políticas de segurança. Se precisar, descreva seu pedido dentro do escopo autorizado ou contate o suporte humano."
`;

      console.log('⚠️ AgentService - Usando instruções de fallback');
      return fallbackInstructions;
    }
  }

  async create(
    createAgentDto: CreateAgentDto,
    currentUserId: string,
  ): Promise<Agent> {
    console.log('🚀 AgentService - Iniciando criação de agente');
    console.log('📋 AgentService - Dados recebidos:', createAgentDto);
    console.log('👤 AgentService - User ID:', currentUserId);

    // Gerar slug único
    const slug = this.agentRepository.makeSlug(createAgentDto.name);
    console.log('🏷️ AgentService - Slug gerado:', slug);

    // Verificar se já existe um agente com o mesmo slug
    const existingAgent = await this.agentRepository.findBySlug(slug);
    if (existingAgent) {
      console.log('❌ AgentService - Agente com slug já existe:', slug);
      throw new ConflictException('Já existe um agente com este nome');
    }

    // Determinar workspaceId: usar o enviado ou o selecionado do usuário
    let targetWorkspaceId = createAgentDto.workspaceId;
    console.log('🏢 AgentService - WorkspaceId recebido:', targetWorkspaceId);

    if (!targetWorkspaceId) {
      console.log(
        '🔍 AgentService - Buscando workspace selecionado do usuário',
      );
      const user = await this.prisma.profile.findUnique({
        where: { id: currentUserId },
        select: { workspaceSelectedId: true },
      });

      console.log('👤 AgentService - Dados do usuário:', user);

      if (!user?.workspaceSelectedId) {
        console.log('❌ AgentService - Usuário não tem workspace selecionado');
        throw new NotFoundException(
          'Workspace não encontrado para o usuário atual',
        );
      }

      targetWorkspaceId = user.workspaceSelectedId;
      console.log(
        '✅ AgentService - Usando workspace selecionado:',
        targetWorkspaceId,
      );
    } else {
      console.log(
        '🔍 AgentService - Validando se workspace existe:',
        targetWorkspaceId,
      );
      // Validar se o workspace existe
      const workspaceExists = await this.prisma.workspace.findUnique({
        where: { id: targetWorkspaceId },
        select: { id: true },
      });

      console.log('🏢 AgentService - Workspace encontrado:', workspaceExists);

      if (!workspaceExists) {
        console.log(
          '❌ AgentService - Workspace não existe:',
          targetWorkspaceId,
        );
        throw new NotFoundException('Workspace informado não existe');
      }
    }

    console.log('🔍 AgentService - Validando se usuário é membro do workspace');
    // Validar se o usuário é membro do workspace
    const membership = await this.prisma.workspaceMember.findFirst({
      where: {
        profileId: currentUserId,
        workspaceId: targetWorkspaceId,
      },
      select: { id: true },
    });

    console.log('👥 AgentService - Membership encontrado:', membership);

    if (!membership) {
      console.log('❌ AgentService - Usuário não é membro do workspace');
      throw new NotFoundException(
        'Usuário não pertence ao workspace informado',
      );
    }

    // 🔒 Verificar limites do plano antes de criar o agente
    console.log(
      '🔒 AgentService - Verificando limites do plano para criação de agente',
    );
    try {
      const planCheck = await this.planLimitsService.checkPlanLimits(
        targetWorkspaceId,
        PlanAction.AGENT_CREATION,
        1,
      );

      if (!planCheck.allowed) {
        console.log('❌ AgentService - Limite de agentes excedido:', planCheck);

        // Criar mensagem mais amigável e informativa
        const currentPlan = planCheck.currentPlan || 'Free';
        const usagePercentage = planCheck.usagePercentage || 0;
        const suggestedPlan = planCheck.suggestedPlan;

        let errorMessage = `🚫 Limite de agentes atingido!\n\n`;
        errorMessage += `📊 **Status atual:**\n`;
        errorMessage += `• Plano: ${currentPlan}\n`;
        errorMessage += `• Agentes utilizados: ${planCheck.currentUsage}/${planCheck.limit}\n`;
        errorMessage += `• Uso: ${usagePercentage}%\n\n`;

        if (suggestedPlan) {
          errorMessage += `💡 **Solução:**\n`;
          errorMessage += `Para criar mais agentes, faça upgrade para o plano **${suggestedPlan}**.\n\n`;
          errorMessage += `🎯 **Benefícios do upgrade:**\n`;
          errorMessage += `• Mais agentes disponíveis\n`;
          errorMessage += `• Recursos avançados\n`;
          errorMessage += `• Suporte prioritário\n\n`;
          errorMessage += `Clique em "Fazer Upgrade" para continuar.`;
        } else {
          errorMessage += `💡 **Solução:**\n`;
          errorMessage += `Entre em contato com o suporte para aumentar seus limites.`;
        }

        throw new ConflictException(errorMessage);
      }

      console.log('✅ AgentService - Limite de agentes permitido:', planCheck);
    } catch (error) {
      if (error instanceof ConflictException) {
        throw error;
      }
      console.error('💥 AgentService - Erro ao verificar limites:', error);
      // Em caso de erro na verificação, permitir a criação (fail-safe)
      console.log(
        '⚠️ AgentService - Continuando criação devido a erro na verificação de limites',
      );
    }

    console.log('✅ AgentService - Criando agente no repositório');

    // Gerar instruções personalizadas baseadas no template
    const personalizedInstructions = this.generateAgentInstructions(
      createAgentDto.name,
      createAgentDto.description ||
        `Agente ${createAgentDto.name} criado automaticamente`,
      createAgentDto.category,
    );

    // Remover modelId do DTO antes de enviar para o Prisma
    const { modelId, workspaceId, ...agentDataWithoutModelId } = createAgentDto;

    const agentData: Prisma.AgentCreateInput = {
      ...agentDataWithoutModelId,
      slug,
      instructions: personalizedInstructions,
      workspace: {
        connect: {
          id: targetWorkspaceId,
        },
      },
      createdBy: {
        connect: {
          id: currentUserId,
        },
      },
      model: {
        connect: {
          id: modelId,
        },
      },
      description: `Agente ${createAgentDto.name} criado automaticamente`,
    };

    console.log('📦 AgentService - Dados para criação:', agentData);

    try {
      const result = await this.agentRepository.create(agentData);
      console.log('✅ AgentService - Agente criado com sucesso:', result.id);
      return result;
    } catch (error) {
      console.error('❌ AgentService - Erro no repositório:', error);
      throw error;
    }
  }

  async findAll(
    query: ModelQuery<'Agent'>,
  ): Promise<Agent[] | { data: Agent[]; count: number }> {
    const parsedQuery = this.queryParserService.parseQuery(query);
    return this.agentRepository.findWithQuery(parsedQuery);
  }

  async findPublic(query: any): Promise<Agent[]> {
    console.log('🔍 AgentService - Buscando agentes públicos para marketplace');
    console.log('📋 AgentService - Query recebida:', query);

    // Buscar apenas agentes publicados e que são templates
    const where: Prisma.AgentWhereInput = {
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

    const agents = await this.prisma.agent.findMany({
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
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    console.log(
      '✅ AgentService - Agentes públicos encontrados:',
      agents.length,
    );
    return agents;
  }

  async findOne(id: string): Promise<Agent> {
    const agent = await this.agentRepository.findById(id);
    if (!agent) {
      throw new NotFoundException(`Agente com ID ${id} não encontrado`);
    }
    return agent;
  }

  async findBySlug(slug: string): Promise<Agent> {
    const agent = await this.agentRepository.findBySlug(slug);
    if (!agent) {
      throw new NotFoundException(`Agente com slug ${slug} não encontrado`);
    }
    return agent;
  }

  async update(id: string, updateAgentDto: UpdateAgentType): Promise<Agent> {
    // Verificar se o agente existe
    await this.findOne(id);

    console.log(updateAgentDto, 'updateAgentDto-2222');
    // Se o nome foi alterado, gerar novo slug
    if (updateAgentDto.name) {
      const newSlug = this.agentRepository.makeSlug(updateAgentDto.name);

      // Verificar se o novo slug já existe (exceto para o próprio agente)
      const existingAgent = await this.agentRepository.findBySlug(newSlug);
      if (existingAgent && existingAgent.id !== id) {
        throw new ConflictException('Já existe um agente com este nome');
      }

      updateAgentDto.slug = newSlug;
    }

    return this.agentRepository.update(id, updateAgentDto);
  }

  async remove(id: string): Promise<Agent> {
    // Verificar se o agente existe
    await this.findOne(id);
    return this.agentRepository.hardDelete(id);
  }

  async hardDelete(id: string): Promise<Agent> {
    // Verificar se o agente existe
    await this.findOne(id);
    return this.agentRepository.delete(id);
  }

  async count(query?: ModelQuery<'Agent'>): Promise<number> {
    const parsedQuery = this.queryParserService.parseQuery(query);

    console.log(query, 'ORIGINAL QUERY - COUNT - AGENT');
    console.log(parsedQuery, 'PARSED QUERY - COUNT - AGENT');
    return this.agentRepository.count(parsedQuery);
  }

  async exists(where: any): Promise<boolean> {
    return this.agentRepository.exists(where);
  }

  /**
   * Alternar status de publicação do agente
   * @param id ID do agente
   * @returns Agente atualizado
   */
  async toggleStatus(id: string): Promise<Agent> {
    console.log('🔄 AgentService - Alternando status do agente:', id);

    // Buscar o agente atual
    const currentAgent = await this.agentRepository.findById(id);
    if (!currentAgent) {
      console.log('❌ AgentService - Agente não encontrado:', id);
      throw new NotFoundException('Agente não encontrado');
    }

    // Alternar o status
    const newStatus = !currentAgent.is_published;
    console.log(
      '🔄 AgentService - Status atual:',
      currentAgent.is_published,
      '-> Novo status:',
      newStatus,
    );

    // Atualizar o agente
    const updatedAgent = await this.agentRepository.update(id, {
      is_published: newStatus,
    });

    console.log(
      '✅ AgentService - Status alternado com sucesso:',
      updatedAgent.is_published,
    );
    return updatedAgent;
  }

  /**
   * Adicionar subagente ao agente
   * @param agentId ID do agente supervisor
   * @param subagentId ID do agente subordinado
   * @returns Agente atualizado com subagentes
   */
  async addSubagent(agentId: string, subagentId: string): Promise<Agent> {
    console.log('👥 AgentService - Adicionando subagente:', {
      agentId,
      subagentId,
    });

    // Validar se não está tentando adicionar o próprio agente como subagente
    if (agentId === subagentId) {
      throw new BadRequestException(
        'Um agente não pode ser subagente de si mesmo',
      );
    }

    // Verificar se o agente supervisor existe
    const supervisorAgentResult = await this.agentRepository.findWithQuery({
      where: { id: agentId },
      include: { subagents: true },
    });

    const supervisorAgent = Array.isArray(supervisorAgentResult)
      ? supervisorAgentResult[0]
      : supervisorAgentResult.data[0];

    if (!supervisorAgent) {
      throw new NotFoundException('Agente supervisor não encontrado');
    }

    // Verificar se o subagente existe
    const subagent = await this.agentRepository.findById(subagentId);
    if (!subagent) {
      throw new NotFoundException('Subagente não encontrado');
    }

    // Verificar se o subagente já não é subagente de outro agente
    if (subagent.supervisorAgentId) {
      throw new BadRequestException(
        'Este agente já é subagente de outro agente',
      );
    }

    // Verificar se já não é subagente deste agente
    const existingSubagent = (supervisorAgent as any).subagents?.find(
      (sub: any) => sub.id === subagentId,
    );
    if (existingSubagent) {
      throw new BadRequestException(
        'Este agente já é subagente deste supervisor',
      );
    }

    // Atualizar o subagente para referenciar o supervisor
    await this.agentRepository.update(subagentId, {
      supervisorAgentId: agentId,
    });

    // Buscar o agente atualizado com subagentes
    const updatedAgentResult = await this.agentRepository.findWithQuery({
      where: { id: agentId },
      include: { subagents: true },
    });

    const updatedAgent = Array.isArray(updatedAgentResult)
      ? updatedAgentResult[0]
      : updatedAgentResult.data[0];

    console.log('✅ AgentService - Subagente adicionado com sucesso');
    return updatedAgent;
  }

  /**
   * Remover subagente do agente
   * @param agentId ID do agente supervisor
   * @param subagentId ID do agente subordinado
   * @returns Agente atualizado sem o subagente
   */
  async removeSubagent(agentId: string, subagentId: string): Promise<Agent> {
    console.log('🗑️ AgentService - Removendo subagente:', {
      agentId,
      subagentId,
    });

    // Verificar se o agente supervisor existe
    const supervisorAgentResult = await this.agentRepository.findWithQuery({
      where: { id: agentId },
      include: { subagents: true },
    });

    const supervisorAgent = Array.isArray(supervisorAgentResult)
      ? supervisorAgentResult[0]
      : supervisorAgentResult.data[0];

    if (!supervisorAgent) {
      throw new NotFoundException('Agente supervisor não encontrado');
    }

    // Verificar se o subagente existe
    const subagent = await this.agentRepository.findById(subagentId);
    if (!subagent) {
      throw new NotFoundException('Subagente não encontrado');
    }

    // Verificar se o subagente realmente pertence a este supervisor
    if (subagent.supervisorAgentId !== agentId) {
      throw new BadRequestException(
        'Este agente não é subagente deste supervisor',
      );
    }

    // Remover a referência do supervisor
    await this.agentRepository.update(subagentId, {
      supervisorAgentId: null,
    });

    // Buscar o agente atualizado com subagentes
    const updatedAgentResult = await this.agentRepository.findWithQuery({
      where: { id: agentId },
      include: { subagents: true },
    });

    const updatedAgent = Array.isArray(updatedAgentResult)
      ? updatedAgentResult[0]
      : updatedAgentResult.data[0];

    console.log('✅ AgentService - Subagente removido com sucesso');
    return updatedAgent;
  }

  /**
   * Buscar subagentes do agente
   * @param agentId ID do agente supervisor
   * @returns Lista de subagentes
   */
  async getSubagents(agentId: string): Promise<Agent[]> {
    console.log('🔍 AgentService - Buscando subagentes do agente:', agentId);

    // Verificar se o agente existe
    const agent = await this.agentRepository.findById(agentId);
    if (!agent) {
      throw new NotFoundException('Agente não encontrado');
    }

    // Buscar subagentes
    const subagentsResult = await this.agentRepository.findWithQuery({
      where: { supervisorAgentId: agentId },
      include: { model: true, workspace: true },
    });

    const subagents = Array.isArray(subagentsResult)
      ? subagentsResult
      : subagentsResult.data;

    console.log('✅ AgentService - Subagentes encontrados:', subagents.length);
    return subagents;
  }
}
