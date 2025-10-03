import { Injectable, NotFoundException } from '@nestjs/common';
import { McpServer } from 'prisma/types';
import { QueryParserService } from 'src/query-parser/query-parser.service';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { ModelQuery } from 'src/types/infTypes';
import { CreateMcpServerType } from './dto/create-mcp-server';
import { UpdateMcpServerType } from './dto/update-mcp-server';

@Injectable()
export class McpServerService {
  constructor(
    private readonly mcpServerRepository: GenericRepositoryMethod<McpServer>,
    private readonly queryParserService: QueryParserService,
  ) {}

  /**
   * Criar novo MCP Server
   */
  async create(data: CreateMcpServerType, userId: string): Promise<McpServer> {
    console.log('🚀 [McpServerService] Criando MCP Server:', data);

    const mcpServerData = {
      ...data,
      createdById: userId,
      status: 'INACTIVE',
      settings: data.settings || {},
      metadata: data.metadata || {},
    };

    const result = await this.mcpServerRepository.create(mcpServerData);
    console.log('✅ [McpServerService] MCP Server criado:', result.id);
    return result;
  }

  /**
   * Buscar todos os MCP Servers
   */
  async findAll(
    query: ModelQuery<'McpServer'>,
  ): Promise<McpServer[] | { data: McpServer[]; count: number }> {
    const parsedQuery = this.queryParserService.parseQuery(query);
    return this.mcpServerRepository.findWithQuery(parsedQuery);
  }

  async findPublic(query: any): Promise<McpServer[]> {
    console.log('🔍 McpServerService - Buscando MCP servers públicos para marketplace');
    console.log('📋 McpServerService - Query recebida:', query);

    // Buscar apenas MCP servers ativos
    const where: any = {
      status: 'ACTIVE',
    };

    // Adicionar filtros de categoria se especificado
    if (query.category) {
      where.metadata = {
        path: ['category'],
        equals: query.category,
      };
    }

    // Adicionar busca por nome se especificado
    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { description: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const mcpServers = await this.mcpServerRepository.findMany({
      where,
      include: {
        tools: {
          where: { isActive: true },
        },
        resources: {
          where: { isActive: true },
        },
        connections: {
          where: { status: 'connected' },
        },
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    console.log('✅ McpServerService - MCP servers públicos encontrados:', mcpServers.length);
    return mcpServers;
  }

  /**
   * Contar MCP Servers
   */
  async count(query: ModelQuery<'McpServer'>): Promise<{ count: number }> {
    console.log('📊 [McpServerService] Contando MCP Servers');
    const count = await this.mcpServerRepository.count(query);
    return { count };
  }

  /**
   * Buscar MCP Server por ID
   */
  async findOne(id: string): Promise<McpServer> {
    console.log('🔍 [McpServerService] Buscando MCP Server por ID:', id);
    const mcpServer = await this.mcpServerRepository.findById(id);
    if (!mcpServer) {
      throw new NotFoundException(`MCP Server com ID ${id} não encontrado`);
    }
    return mcpServer;
  }

  /**
   * Atualizar MCP Server
   */
  async update(id: string, data: UpdateMcpServerType): Promise<McpServer> {
    console.log('🔄 [McpServerService] Atualizando MCP Server:', id, data);

    // Verificar se o MCP Server existe
    await this.findOne(id);

    const result = await this.mcpServerRepository.update(id, data);
    console.log('✅ [McpServerService] MCP Server atualizado:', id);
    return result;
  }

  /**
   * Deletar MCP Server
   */
  async remove(id: string): Promise<void> {
    console.log('🗑️ [McpServerService] Deletando MCP Server:', id);

    // Verificar se o MCP Server existe
    await this.findOne(id);

    await this.mcpServerRepository.delete(id);
    console.log('✅ [McpServerService] MCP Server deletado:', id);
  }

  /**
   * Testar conexão do MCP Server
   */
  async testConnection(
    id: string,
  ): Promise<{ success: boolean; message: string }> {
    console.log('🔗 [McpServerService] Testando conexão do MCP Server:', id);

    const mcpServer = await this.findOne(id);

    try {
      if (!mcpServer.url) {
        return { success: false, message: 'URL não encontrada' };
      }

      // Aqui você implementaria a lógica real de teste de conexão
      // Por exemplo, tentar conectar ao servidor MCP usando a URL e porta

      // Simulação de teste de conexão
      const isReachable = await this.pingServer(
        mcpServer.url,
        mcpServer.port ?? undefined,
      );

      if (isReachable) {
        console.log('✅ [McpServerService] Conexão testada com sucesso');
        return { success: true, message: 'Conexão estabelecida com sucesso' };
      } else {
        console.log('❌ [McpServerService] Falha no teste de conexão');
        return {
          success: false,
          message: 'Não foi possível conectar ao servidor',
        };
      }
    } catch (error) {
      console.error('❌ [McpServerService] Erro no teste de conexão:', error);
      return { success: false, message: 'Erro ao testar conexão' };
    }
  }

  /**
   * Ativar MCP Server
   */
  async activate(id: string): Promise<McpServer> {
    console.log('🟢 [McpServerService] Ativando MCP Server:', id);

    const result = await this.update(id, {
      status: 'ACTIVE',
      isActive: true,
    });

    console.log('✅ [McpServerService] MCP Server ativado:', id);
    return result;
  }

  /**
   * Desativar MCP Server
   */
  async deactivate(id: string): Promise<McpServer> {
    console.log('🔴 [McpServerService] Desativando MCP Server:', id);

    const result = await this.update(id, {
      status: 'INACTIVE',
      isActive: false,
    });

    console.log('✅ [McpServerService] MCP Server desativado:', id);
    return result;
  }

  /**
   * Método auxiliar para testar conectividade do servidor
   */
  private async pingServer(url: string, port?: number): Promise<boolean> {
    try {
      // Implementação básica de teste de conectividade
      // Em produção, você usaria uma biblioteca como axios ou node-fetch
      const testUrl = port ? `${url}:${port}` : url;

      // Simulação de teste (sempre retorna true para demonstração)
      // Em produção, você faria uma requisição real
      return true;
    } catch (error) {
      console.error('❌ [McpServerService] Erro ao testar servidor:', error);
      return false;
    }
  }
}
