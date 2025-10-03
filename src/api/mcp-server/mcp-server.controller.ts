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
import { JwtAuthGuard } from 'src/auth/jwt.auth.guard';
import { ModelQuery } from 'src/types/infTypes';
import { ZodError } from 'zod';
import { McpServerService } from './mcp-server.service';
import { CreateMcpServerSchema } from './dto/create-mcp-server';
import { McpServerIdSchema, McpServerIdType } from './dto/params-mcp-server';
import {
  UpdateMcpServerSchema,
  UpdateMcpServerType,
} from './dto/update-mcp-server';

/**
 * Controller para gerenciamento de MCP Servers
 * Implementa validação Zod em todos os endpoints
 */
@Controller('mcp-servers')
@UseGuards(JwtAuthGuard)
export class McpServerController {
  constructor(private readonly mcpServerService: McpServerService) {}

  /**
   * Método helper para tratar erros de validação Zod
   * Implementa o princípio DRY (Don't Repeat Yourself)
   */
  private handleZodError(error: ZodError) {
    const errorMessage = error.errors.map((err) => err.message).join(', ');
    throw new BadRequestException(`Erro de validação: ${errorMessage}`);
  }

  /**
   * POST /mcp-servers
   * Criar novo MCP Server
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() body: any, @Req() req: any) {
    try {
      console.log('🚀 [McpServerController] Criando novo MCP Server');
      const validatedData = CreateMcpServerSchema.parse(body);
      const result = await this.mcpServerService.create(
        validatedData,
        req.user.id,
      );
      console.log('✅ [McpServerController] MCP Server criado com sucesso');
      return result;
    } catch (error) {
      console.error(
        '❌ [McpServerController] Erro ao criar MCP Server:',
        error,
      );
      if (error instanceof ZodError) {
        this.handleZodError(error);
      }
      throw error;
    }
  }

  /**
   * GET /mcp-servers
   * Listar todos os MCP Servers com filtros opcionais
   */
  @Get()
  async findAll(@Query() query: ModelQuery<'McpServer'>) {
    console.log('🔍 [McpServerController] Buscando MCP Servers');
    return this.mcpServerService.findAll(query);
  }

  /**
   * GET /mcp-servers/count
   * Contar total de MCP Servers
   */
  @Get('count')
  async count(@Query() query: ModelQuery<'McpServer'>) {
    console.log('📊 [McpServerController] Contando MCP Servers');
    return this.mcpServerService.count(query);
  }

  /**
   * GET /mcp-servers/:id
   * Buscar MCP Server por ID
   */
  @Get(':id')
  async findOne(@Param() params: McpServerIdType) {
    console.log(
      '🔍 [McpServerController] Buscando MCP Server por ID:',
      params.id,
    );
    return this.mcpServerService.findOne(params.id);
  }

  /**
   * PATCH /mcp-servers/:id
   * Atualizar MCP Server
   */
  @Patch(':id')
  async update(@Param() params: McpServerIdType, @Body() body: any) {
    try {
      console.log(
        '🔄 [McpServerController] Atualizando MCP Server:',
        params.id,
      );
      const validatedData = UpdateMcpServerSchema.parse(body);
      const result = await this.mcpServerService.update(
        params.id,
        validatedData,
      );
      console.log('✅ [McpServerController] MCP Server atualizado com sucesso');
      return result;
    } catch (error) {
      console.error(
        '❌ [McpServerController] Erro ao atualizar MCP Server:',
        error,
      );
      if (error instanceof ZodError) {
        this.handleZodError(error);
      }
      throw error;
    }
  }

  /**
   * DELETE /mcp-servers/:id
   * Deletar MCP Server
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param() params: McpServerIdType) {
    console.log('🗑️ [McpServerController] Deletando MCP Server:', params.id);
    await this.mcpServerService.remove(params.id);
    console.log('✅ [McpServerController] MCP Server deletado com sucesso');
  }

  /**
   * POST /mcp-servers/:id/test-connection
   * Testar conexão do MCP Server
   */
  @Post(':id/test-connection')
  async testConnection(@Param() params: McpServerIdType) {
    console.log(
      '🔗 [McpServerController] Testando conexão do MCP Server:',
      params.id,
    );
    const result = await this.mcpServerService.testConnection(params.id);
    console.log('✅ [McpServerController] Teste de conexão concluído');
    return result;
  }

  /**
   * POST /mcp-servers/:id/activate
   * Ativar MCP Server
   */
  @Post(':id/activate')
  async activate(@Param() params: McpServerIdType) {
    console.log('🟢 [McpServerController] Ativando MCP Server:', params.id);
    const result = await this.mcpServerService.activate(params.id);
    console.log('✅ [McpServerController] MCP Server ativado com sucesso');
    return result;
  }

  /**
   * POST /mcp-servers/:id/deactivate
   * Desativar MCP Server
   */
  @Post(':id/deactivate')
  async deactivate(@Param() params: McpServerIdType) {
    console.log('🔴 [McpServerController] Desativando MCP Server:', params.id);
    const result = await this.mcpServerService.deactivate(params.id);
    console.log('✅ [McpServerController] MCP Server desativado com sucesso');
    return result;
  }
}
