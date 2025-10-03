import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Tool } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import { QueryParserService } from 'src/query-parser/query-parser.service';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { ModelQuery } from 'src/types/infTypes';
import { CreateToolDto } from './dto/create-tool';
import { UpdateToolType } from './dto/update-tool';

/**
 * Service para gerenciamento de tools
 * Implementa a lógica de negócio seguindo os princípios SOLID
 */
@Injectable()
export class ToolService {
  constructor(
    private readonly toolRepository: GenericRepositoryMethod<Tool>,
    private readonly queryParserService: QueryParserService,
    private readonly prisma: PrismaService,
  ) {}

  /**
   * Criar uma nova tool
   * @param createToolDto Dados para criação da tool
   * @param currentUserId ID do usuário atual
   * @returns Tool criada
   */
  async create(
    createToolDto: CreateToolDto,
    currentUserId: string,
  ): Promise<Tool> {
    console.log('🚀 ToolService - Iniciando criação de tool');
    console.log('📋 ToolService - Dados recebidos:', createToolDto);
    console.log('👤 ToolService - User ID:', currentUserId);

    // Gerar slug único
    const slug = this.toolRepository.makeSlug(createToolDto.name);
    console.log('🏷️ ToolService - Slug gerado:', slug);

    // Verificar se já existe uma tool com o mesmo slug
    const existingTool = await this.toolRepository.findBySlug(slug);
    if (existingTool) {
      console.log('❌ ToolService - Tool com slug já existe:', slug);
      throw new ConflictException('Já existe uma tool com este nome');
    }

    // Validar se o agente existe e se o usuário tem permissão
    console.log('🔍 ToolService - Validando agente:', createToolDto.agentId);
    const agent = await this.prisma.agent.findUnique({
      where: { id: createToolDto.agentId },
      select: {
        id: true,
        workspaceId: true,
        createdById: true,
      },
    });

    if (!agent) {
      console.log('❌ ToolService - Agente não encontrado');
      throw new NotFoundException('Agente informado não existe');
    }

    // Verificar se o usuário é o criador do agente ou membro do workspace
    if (agent.createdById !== currentUserId) {
      console.log('🔍 ToolService - Verificando permissões no workspace');
      const membership = await this.prisma.workspaceMember.findFirst({
        where: {
          profileId: currentUserId,
          workspaceId: agent.workspaceId as string,
        },
        select: { id: true },
      });

      if (!membership) {
        console.log('❌ ToolService - Usuário não tem permissão');
        throw new NotFoundException(
          'Usuário não tem permissão para criar tools neste agente',
        );
      }
    }

    console.log('✅ ToolService - Criando tool no repositório');

    const toolData = {
      ...createToolDto,
      slug,
      config: createToolDto.config || {},
      isActive: createToolDto.isActive ?? true,
    };

    console.log('📦 ToolService - Dados para criação:', toolData);

    try {
      const result = await this.toolRepository.create(toolData);
      console.log('✅ ToolService - Tool criada com sucesso:', result.id);
      return result;
    } catch (error) {
      console.error('❌ ToolService - Erro no repositório:', error);
      throw error;
    }
  }

  /**
   * Buscar todas as tools com filtros opcionais
   * @param query Query de filtros
   * @returns Lista de tools ou objeto com dados e contagem
   */
  async findAll(
    query: ModelQuery<'Tool'>,
  ): Promise<Tool[] | { data: Tool[]; count: number }> {
    const parsedQuery = this.queryParserService.parseQuery(query);
    return this.toolRepository.findWithQuery(parsedQuery);
  }

  /**
   * Buscar tool por ID
   * @param id ID da tool
   * @returns Tool encontrada
   */
  async findOne(id: string): Promise<Tool> {
    const tool = await this.toolRepository.findById(id);
    if (!tool) {
      throw new NotFoundException(`Tool com ID ${id} não encontrada`);
    }
    return tool;
  }

  /**
   * Buscar tool por slug
   * @param slug Slug da tool
   * @returns Tool encontrada
   */
  async findBySlug(slug: string): Promise<Tool> {
    const tool = await this.toolRepository.findBySlug(slug);
    if (!tool) {
      throw new NotFoundException(`Tool com slug ${slug} não encontrada`);
    }
    return tool;
  }

  /**
   * Buscar tools por agente
   * @param agentId ID do agente
   * @returns Lista de tools do agente
   */
  async findByAgent(agentId: string): Promise<Tool[]> {
    // Validar se o agente existe
    const agent = await this.prisma.agent.findUnique({
      where: { id: agentId },
      select: { id: true },
    });

    if (!agent) {
      throw new NotFoundException(`Agente com ID ${agentId} não encontrado`);
    }

    return this.prisma.tool.findMany({
      where: { agentId },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Atualizar tool
   * @param id ID da tool
   * @param updateToolDto Dados para atualização
   * @returns Tool atualizada
   */
  async update(id: string, updateToolDto: UpdateToolType): Promise<Tool> {
    // Verificar se a tool existe
    await this.findOne(id);

    console.log('🔄 ToolService - Atualizando tool:', id, updateToolDto);

    // Se o nome foi alterado, gerar novo slug
    if (updateToolDto.name) {
      const newSlug = this.toolRepository.makeSlug(updateToolDto.name);

      // Verificar se o novo slug já existe (exceto para a própria tool)
      const existingTool = await this.toolRepository.findBySlug(newSlug);
      if (existingTool && existingTool.id !== id) {
        throw new ConflictException('Já existe uma tool com este nome');
      }

      updateToolDto.slug = newSlug;
    }

    return this.toolRepository.update(id, updateToolDto);
  }

  /**
   * Remover tool (soft delete)
   * @param id ID da tool
   * @returns Tool removida
   */
  async remove(id: string): Promise<Tool> {
    // Verificar se a tool existe
    await this.findOne(id);
    return this.toolRepository.hardDelete(id);
  }

  /**
   * Remover tool permanentemente (hard delete)
   * @param id ID da tool
   * @returns Tool removida
   */
  async hardDelete(id: string): Promise<Tool> {
    // Verificar se a tool existe
    await this.findOne(id);
    return this.toolRepository.delete(id);
  }

  /**
   * Contar total de tools
   * @param query Query de filtros opcionais
   * @returns Número total de tools
   */
  async count(query?: ModelQuery<'Tool'>): Promise<number> {
    const parsedQuery = this.queryParserService.parseQuery(query);
    return this.toolRepository.count(parsedQuery);
  }

  /**
   * Verificar se tool existe
   * @param where Condições de busca
   * @returns True se existir, false caso contrário
   */
  async exists(where: any): Promise<boolean> {
    return this.toolRepository.exists(where);
  }

  /**
   * Alternar status ativo/inativo da tool
   * @param id ID da tool
   * @returns Tool atualizada
   */
  async toggleStatus(id: string): Promise<Tool> {
    console.log('🔄 ToolService - Alternando status da tool:', id);

    // Buscar a tool atual
    const currentTool = await this.toolRepository.findById(id);
    if (!currentTool) {
      console.log('❌ ToolService - Tool não encontrada:', id);
      throw new NotFoundException('Tool não encontrada');
    }

    // Alternar o status
    const newStatus = !currentTool.isActive;
    console.log(
      '🔄 ToolService - Status atual:',
      currentTool.isActive,
      '-> Novo status:',
      newStatus,
    );

    // Atualizar a tool
    const updatedTool = await this.toolRepository.update(id, {
      isActive: newStatus,
    });

    console.log(
      '✅ ToolService - Status alternado com sucesso:',
      updatedTool.isActive,
    );
    return updatedTool;
  }

  /**
   * Buscar tools por tipo
   * @param type Tipo da tool
   * @returns Lista de tools do tipo especificado
   */
  async findByType(type: string): Promise<Tool[]> {
    return this.prisma.tool.findMany({
      where: { type: type as any },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Buscar tools ativas
   * @returns Lista de tools ativas
   */
  async findActive(): Promise<Tool[]> {
    return this.prisma.tool.findMany({
      where: { isActive: true },
      orderBy: { createdAt: 'desc' },
    });
  }
}
