import { Controller, Get, Res } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';

@ApiTags('docs')
@Controller('docs')
export class DocsController {
  @Get()
  @ApiOperation({
    summary: 'Redirecionar para documentação',
    description: 'Redireciona para a interface do Swagger UI',
  })
  @ApiResponse({
    status: 302,
    description: 'Redirecionamento para /api/docs',
  })
  async redirectToDocs(@Res() res: Response) {
    console.log('📚 [DocsController] Redirecionando para documentação...');
    return res.redirect('/api/docs');
  }

  @Get('info')
  @ApiOperation({
    summary: 'Informações da API',
    description: 'Retorna informações sobre a API FreeSpirit',
  })
  @ApiResponse({
    status: 200,
    description: 'Informações da API',
    schema: {
      type: 'object',
      properties: {
        name: { type: 'string', example: 'FreeSpirit API' },
        version: { type: 'string', example: '1.0.0' },
        description: {
          type: 'string',
          example: 'API completa do sistema FreeSpirit',
        },
        endpoints: {
          type: 'object',
          properties: {
            auth: { type: 'string', example: '/api/auth' },
            profile: { type: 'string', example: '/api/profile' },
            docs: { type: 'string', example: '/api/docs' },
          },
        },
        documentation: { type: 'string', example: '/api/docs' },
      },
    },
  })
  async getApiInfo() {
    console.log('📚 [DocsController] Retornando informações da API...');

    return {
      name: 'FreeSpirit API',
      version: '1.0.0',
      description:
        'API completa do sistema FreeSpirit para gerenciamento de perfis, sonhos, metas e hábitos',
      endpoints: {
        auth: '/api/auth',
        profile: '/api/profile',
        docs: '/api/docs',
      },
      documentation: '/api/docs',
      features: [
        'Autenticação JWT',
        'Gerenciamento de perfis',
        'Busca inteligente',
        'Soft delete',
        'Validações robustas',
        'Logs coloridos',
        'Documentação automática',
      ],
      technologies: [
        'NestJS',
        'TypeScript',
        'Prisma',
        'PostgreSQL',
        'Swagger/OpenAPI',
        'JWT',
      ],
    };
  }

  @Get('health')
  @ApiOperation({
    summary: 'Status da API',
    description: 'Verifica se a API está funcionando corretamente',
  })
  @ApiResponse({
    status: 200,
    description: 'API funcionando corretamente',
    schema: {
      type: 'object',
      properties: {
        status: { type: 'string', example: 'ok' },
        timestamp: { type: 'string', example: '2024-01-01T00:00:00.000Z' },
        uptime: { type: 'number', example: 123456 },
        environment: { type: 'string', example: 'development' },
      },
    },
  })
  async getHealth() {
    console.log('🏥 [DocsController] Verificando saúde da API...');

    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || 'development',
      version: '1.0.0',
    };
  }
}
