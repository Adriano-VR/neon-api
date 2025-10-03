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
import { ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/jwt.auth.guard';
import { TaskService } from './task.service';
import { TaskWorkerService } from './task-worker.service';
import { QueryParserService } from '../../query-parser/query-parser.service';
import { PrismaService } from '../../prisma/prisma.service';

@ApiTags('tasks')
@Controller('tasks')
@UseGuards(JwtAuthGuard)
export class TaskController {
  constructor(
    private readonly taskService: TaskService,
    private readonly taskWorkerService: TaskWorkerService,
    private readonly queryParserService: QueryParserService,
    private readonly prisma: PrismaService,
  ) {}

  @Get()
  async findAll(@Query() query: any, @Req() req: any) {
    try {
      console.log('🔍 TaskController - Buscando todas as tasks');
      console.log(
        '🔍 TaskController - Query recebida:',
        JSON.stringify(query, null, 2),
      );

      const userId = req?.user?.sub;
      if (!userId) {
        throw new BadRequestException('User ID não encontrado');
      }

      // Processar query com o QueryParserService
      const parsedQuery = this.queryParserService.parseQuery(query);
      console.log(
        '🔍 TaskController - Query processada:',
        JSON.stringify(parsedQuery, null, 2),
      );

      // Verificar se workspaceId foi fornecido na query
      let workspaceId = parsedQuery.where?.workspaceId;

      console.log('🔍 TaskController - WorkspaceId da query:', workspaceId);

      if (!workspaceId) {
        // Se não foi fornecido, buscar do perfil do usuário
        console.log(
          '🔍 TaskController - WorkspaceId não fornecido, buscando do perfil...',
        );
        const profile = await this.prisma.profile.findUnique({
          where: { id: userId },
          select: { workspaceSelectedId: true },
        });

        if (!profile?.workspaceSelectedId) {
          throw new BadRequestException(
            'Usuário não possui workspace selecionado',
          );
        }

        workspaceId = profile.workspaceSelectedId;
        console.log('🔍 TaskController - WorkspaceId do perfil:', workspaceId);
      } else {
        console.log(
          '🔍 TaskController - Usando workspaceId da query:',
          workspaceId,
        );
      }

      // Filtrar por workspace (da query ou do perfil)
      parsedQuery.where = { ...parsedQuery.where, workspaceId };

      console.log(
        '🔍 TaskController - Query final:',
        JSON.stringify(parsedQuery, null, 2),
      );
      return await this.taskService.findAll(parsedQuery);
    } catch (error) {
      console.error('❌ TaskController - Erro ao buscar tasks:', error);
      throw error;
    }
  }

  @Get('test-search')
  async testSearch(@Query() query: any) {
    try {
      console.log('🔍 TaskController - Teste de busca sem autenticação');
      console.log(
        '🔍 TaskController - Query recebida:',
        JSON.stringify(query, null, 2),
      );

      // Processar query com o QueryParserService
      const parsedQuery = this.queryParserService.parseQuery(query);
      console.log(
        '🔍 TaskController - Query processada:',
        JSON.stringify(parsedQuery, null, 2),
      );

      // Usar workspace fixo para teste
      const testWorkspaceId = '0be79c7a-aaf6-4995-a875-25930fcaf485';
      parsedQuery.where = {
        ...parsedQuery.where,
        workspaceId: testWorkspaceId,
      };

      console.log(
        '🔍 TaskController - Query final:',
        JSON.stringify(parsedQuery, null, 2),
      );

      const results = await this.taskService.findAll(parsedQuery);
      console.log(
        '✅ TaskController - Resultados encontrados:',
        results.length,
      );
      console.log('✅ TaskController - Resultados:', results);

      return results;
    } catch (error) {
      console.error('❌ TaskController - Erro no teste de busca:', error);
      throw error;
    }
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Query() query: any) {
    try {
      console.log('🔍 TaskController - Buscando task:', id);
      return await this.taskService.findOne(id, query);
    } catch (error) {
      console.error('❌ TaskController - Erro ao buscar task:', error);
      throw error;
    }
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() body: any, @Req() req: any) {
    try {
      console.log('🚀 TaskController - Criando nova task');
      const userId = req?.user?.sub;
      if (!userId) {
        throw new BadRequestException('User ID não encontrado');
      }

      // Buscar profile do usuário para obter o workspace selecionado
      const profile = await this.prisma.profile.findUnique({
        where: { id: userId },
        select: { workspaceSelectedId: true },
      });

      if (!profile?.workspaceSelectedId) {
        throw new BadRequestException(
          'Usuário não possui workspace selecionado',
        );
      }

      // Adicionar workspace do usuário
      body.workspaceId = profile.workspaceSelectedId;

      return await this.taskService.create(body);
    } catch (error) {
      console.error('❌ TaskController - Erro ao criar task:', error);
      throw error;
    }
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() body: any, @Req() req: any) {
    try {
      console.log(
        '🔄 TaskController - Atualizando task:',
        id,
        'com dados:',
        body,
      );

      const userId = req?.user?.sub;
      const workspaceId = req?.user?.workspaceId;

      console.log(
        '🔍 TaskController - User ID:',
        userId,
        'Workspace ID:',
        workspaceId,
      );

      if (!userId) {
        throw new BadRequestException('User ID não encontrado');
      }

      return await this.taskService.update(id, body);
    } catch (error) {
      console.error('❌ TaskController - Erro ao atualizar task:', error);
      throw error;
    }
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    try {
      console.log('🗑️ TaskController - Deletando task:', id);
      return await this.taskService.remove(id);
    } catch (error) {
      console.error('❌ TaskController - Erro ao deletar task:', error);
      throw error;
    }
  }

  @Post(':id/execute')
  async execute(@Param('id') id: string) {
    try {
      // Verificar se é uma rota especial do Google Cloud
      if (id === 'gcloud') {
        throw new BadRequestException('Use /api/tasks/gcloud/execute para execuções do Google Cloud Scheduler');
      }
      
      console.log('▶️ TaskController - Executando task:', id);
      return await this.taskService.execute(id);
    } catch (error) {
      console.error('❌ TaskController - Erro ao executar task:', error);
      throw error;
    }
  }

  // Endpoints para controle do worker
  @Get('worker/status')
  async getWorkerStatus() {
    try {
      console.log('📊 TaskController - Buscando status do worker');
      return await this.taskWorkerService.getWorkerStatus();
    } catch (error) {
      console.error(
        '❌ TaskController - Erro ao buscar status do worker:',
        error,
      );
      throw error;
    }
  }

  @Post('worker/enable')
  async enableWorker() {
    try {
      console.log('🔄 TaskController - Habilitando worker');
      await this.taskWorkerService.enableWorker();
      return { message: 'Worker habilitado com sucesso' };
    } catch (error) {
      console.error('❌ TaskController - Erro ao habilitar worker:', error);
      throw error;
    }
  }

  @Post('worker/disable')
  async disableWorker() {
    try {
      console.log('🔄 TaskController - Desabilitando worker');
      await this.taskWorkerService.disableWorker();
      return { message: 'Worker desabilitado com sucesso' };
    } catch (error) {
      console.error('❌ TaskController - Erro ao desabilitar worker:', error);
      throw error;
    }
  }

  @Post('worker/run')
  async runWorker() {
    try {
      console.log('🚀 TaskController - Executando worker manualmente');
      const result = await this.taskWorkerService.runWorker();
      return {
        message: 'Worker executado com sucesso',
        processedExecutions: result.processedExecutions,
        failedExecutions: result.failedExecutions,
      };
    } catch (error) {
      console.error('❌ TaskController - Erro ao executar worker:', error);
      throw error;
    }
  }

  @Get('queue/status')
  async getQueueStatus() {
    try {
      console.log('📊 TaskController - Buscando status da fila');
      return await this.taskService.getQueueStatus();
    } catch (error) {
      console.error(
        '❌ TaskController - Erro ao buscar status da fila:',
        error,
      );
      throw error;
    }
  }

  @Post(':id/reactivate')
  async reactivateTask(@Param('id') id: string) {
    try {
      console.log('🔄 TaskController - Reativando task:', id);
      return await this.taskService.reactivateTask(id);
    } catch (error) {
      console.error('❌ TaskController - Erro ao reativar task:', error);
      throw error;
    }
  }

  @Post(':id/schedule')
  async scheduleTask(
    @Param('id') id: string,
    @Body() body: { scheduledAt: string; priority?: number },
  ) {
    try {
      console.log('📅 TaskController - Agendando task:', id);

      const scheduledAt = new Date(body.scheduledAt);
      const priority = body.priority || 0;

      // Criar TaskQueue e execução através do service
      const result = await this.taskService.scheduleTask(
        id,
        scheduledAt,
        priority,
      );

      return {
        message: 'Task agendada com sucesso',
        taskQueueId: result.taskQueue.id,
        executionId: result.execution.id,
      };
    } catch (error) {
      console.error('❌ TaskController - Erro ao agendar task:', error);
      throw error;
    }
  }
}
