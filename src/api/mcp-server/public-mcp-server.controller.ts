import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Query,
} from '@nestjs/common';
import { McpServerService } from './mcp-server.service';

/**
 * Controller público para MCP servers do marketplace
 * Permite busca de MCP servers sem autenticação
 */
@Controller('mcp-servers/public')
export class PublicMcpServerController {
  constructor(private readonly mcpServerService: McpServerService) {}

  /**
   * GET /mcp-servers/public
   * Buscar MCP servers públicos para o marketplace
   */
  @Get()
  @HttpCode(HttpStatus.OK)
  async findPublic(@Query() query: any) {
    try {
      console.log('🔍 PublicMcpServerController - Buscando MCP servers públicos');
      console.log('📋 PublicMcpServerController - Query recebida:', query);

      const result = await this.mcpServerService.findPublic(query);
      console.log('✅ PublicMcpServerController - MCP servers encontrados:', result.length);

      return result;
    } catch (error) {
      console.error('❌ PublicMcpServerController - Erro ao buscar MCP servers:', error);
      throw error;
    }
  }
}
