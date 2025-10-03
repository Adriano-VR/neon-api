import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Logger,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { GCloudTaskService } from './gcloud-task.service';

interface GCloudTaskRequest {
  taskId: string;
  executionType: 'scheduled' | 'manual' | 'immediate';
}

@ApiTags('gcloud-tasks')
@Controller('tasks/gcloud')
export class GCloudTaskController {
  private readonly logger = new Logger(GCloudTaskController.name);

  constructor(
    private readonly gcloudTaskService: GCloudTaskService,
  ) {}

  @Post('execute')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Executa TaskExecution via Google Cloud Scheduler',
    description: 'Endpoint chamado pelo Google Cloud Scheduler para executar tasks agendadas',
  })
  @ApiResponse({
    status: 200,
    description: 'TaskExecution executada com sucesso',
  })
  @ApiResponse({
    status: 400,
    description: 'Dados inválidos ou task não encontrada',
  })
  async executeTask(@Body() body: GCloudTaskRequest) {
    this.logger.log('☁️ GCloudTaskController - Delegando execução para GCloudTaskService');
    return await this.gcloudTaskService.executeTask(body);
  }

  @Post('health')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Health check para Google Cloud Scheduler',
    description: 'Endpoint para verificar se o serviço está funcionando',
  })
  async healthCheck() {
    this.logger.log('🏥 GCloudTaskController - Delegando health check para GCloudTaskService');
    return await this.gcloudTaskService.healthCheck();
  }
}
