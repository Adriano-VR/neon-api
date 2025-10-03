import {
  Controller,
  Get,
  Param,
  Query,
  UseGuards,
  ParseIntPipe,
  BadRequestException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/jwt.auth.guard';
import { FlowAnalytics } from './flow-analytics.service';
import { FlowExecutionTracker } from './flow-execution-tracker.service';

@ApiTags('Flow Analytics')
@Controller('flows/:flowId/analytics')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('api-key')
export class FlowAnalyticsController {
  constructor(
    private readonly flowAnalytics: FlowAnalytics,
    private readonly flowExecutionTracker: FlowExecutionTracker,
  ) {}

  @Get('stats')
  @ApiOperation({ summary: 'Obter estatísticas gerais do flow' })
  @ApiParam({ name: 'flowId', description: 'ID do flow' })
  @ApiResponse({
    status: 200,
    description: 'Estatísticas do flow',
    schema: {
      example: {
        total: 100,
        completed: 85,
        failed: 15,
        successRate: 85.0,
        averageDuration: 2500,
        totalRetries: 5,
        retrySuccessRate: 80.0,
      },
    },
  })
  async getFlowStats(@Param('flowId') flowId: string) {
    return await this.flowAnalytics.getFlowStats(flowId);
  }

  @Get('executions')
  @ApiOperation({ summary: 'Obter todas as execuções do flow' })
  @ApiParam({ name: 'flowId', description: 'ID do flow' })
  @ApiResponse({
    status: 200,
    description: 'Lista de execuções',
  })
  async getFlowExecutions(@Param('flowId') flowId: string) {
    return await this.flowAnalytics.getFlowExecutions(flowId);
  }

  @Get('executions/original')
  @ApiOperation({ summary: 'Obter execuções originais (sem retries)' })
  @ApiParam({ name: 'flowId', description: 'ID do flow' })
  @ApiResponse({
    status: 200,
    description: 'Lista de execuções originais',
  })
  async getOriginalFlowExecutions(@Param('flowId') flowId: string) {
    return await this.flowAnalytics.getOriginalFlowExecutions(flowId);
  }

  @Get('executions/running')
  @ApiOperation({ summary: 'Obter execuções em andamento' })
  @ApiParam({ name: 'flowId', description: 'ID do flow' })
  @ApiResponse({
    status: 200,
    description: 'Lista de execuções em andamento',
  })
  async getRunningExecutions(@Param('flowId') flowId: string) {
    return await this.flowAnalytics.getRunningExecutions(flowId);
  }

  @Get('executions/period')
  @ApiOperation({ summary: 'Obter execuções por período' })
  @ApiParam({ name: 'flowId', description: 'ID do flow' })
  @ApiQuery({ name: 'startDate', description: 'Data inicial (ISO string)' })
  @ApiQuery({ name: 'endDate', description: 'Data final (ISO string)' })
  @ApiResponse({
    status: 200,
    description: 'Lista de execuções no período',
  })
  async getExecutionsByPeriod(
    @Param('flowId') flowId: string,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    try {
      const start = new Date(startDate);
      const end = new Date(endDate);

      if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        throw new BadRequestException('Datas inválidas');
      }

      return await this.flowAnalytics.getExecutionsByPeriod(flowId, start, end);
    } catch (error) {
      throw new BadRequestException('Formato de data inválido');
    }
  }

  @Get('executions/:threadId')
  @ApiOperation({ summary: 'Obter detalhes de uma execução específica' })
  @ApiParam({ name: 'flowId', description: 'ID do flow' })
  @ApiParam({ name: 'threadId', description: 'ID da thread da execução' })
  @ApiResponse({
    status: 200,
    description: 'Detalhes da execução',
  })
  async getExecutionById(
    @Param('flowId') flowId: string,
    @Param('threadId') threadId: string,
  ) {
    return await this.flowExecutionTracker.getExecutionById(threadId);
  }

  @Get('executions/:threadId/events')
  @ApiOperation({ summary: 'Obter eventos de uma execução específica' })
  @ApiParam({ name: 'flowId', description: 'ID do flow' })
  @ApiParam({ name: 'threadId', description: 'ID da thread da execução' })
  @ApiResponse({
    status: 200,
    description: 'Lista de eventos da execução',
  })
  async getExecutionEvents(
    @Param('flowId') flowId: string,
    @Param('threadId') threadId: string,
  ) {
    return await this.flowAnalytics.getExecutionEvents(threadId);
  }

  @Get('executions/:threadId/retries')
  @ApiOperation({ summary: 'Obter retries de uma execução específica' })
  @ApiParam({ name: 'flowId', description: 'ID do flow' })
  @ApiParam({
    name: 'threadId',
    description: 'ID da thread da execução original',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de retries da execução',
  })
  async getRetriesForExecution(
    @Param('flowId') flowId: string,
    @Param('threadId') threadId: string,
  ) {
    return await this.flowAnalytics.getRetriesForExecution(threadId);
  }

  @Get('nodes/stats')
  @ApiOperation({ summary: 'Obter estatísticas de execução por nó' })
  @ApiParam({ name: 'flowId', description: 'ID do flow' })
  @ApiResponse({
    status: 200,
    description: 'Estatísticas por nó',
  })
  async getNodeExecutionStats(@Param('flowId') flowId: string) {
    return await this.flowAnalytics.getNodeExecutionStats(flowId);
  }

  @Get('nodes/top-executed')
  @ApiOperation({ summary: 'Obter top nós mais executados' })
  @ApiParam({ name: 'flowId', description: 'ID do flow' })
  @ApiQuery({
    name: 'limit',
    description: 'Limite de resultados',
    required: false,
  })
  @ApiResponse({
    status: 200,
    description: 'Top nós mais executados',
  })
  async getTopExecutedNodes(
    @Param('flowId') flowId: string,
    @Query('limit', new ParseIntPipe({ optional: true })) limit?: number,
  ) {
    return await this.flowAnalytics.getTopExecutedNodes(flowId, limit || 10);
  }

  @Get('nodes/top-errors')
  @ApiOperation({ summary: 'Obter nós com mais erros' })
  @ApiParam({ name: 'flowId', description: 'ID do flow' })
  @ApiQuery({
    name: 'limit',
    description: 'Limite de resultados',
    required: false,
  })
  @ApiResponse({
    status: 200,
    description: 'Nós com mais erros',
  })
  async getTopErrorNodes(
    @Param('flowId') flowId: string,
    @Query('limit', new ParseIntPipe({ optional: true })) limit?: number,
  ) {
    return await this.flowAnalytics.getTopErrorNodes(flowId, limit || 10);
  }

  @Get('timeline')
  @ApiOperation({ summary: 'Obter timeline de execuções' })
  @ApiParam({ name: 'flowId', description: 'ID do flow' })
  @ApiQuery({
    name: 'days',
    description: 'Número de dias para buscar',
    required: false,
  })
  @ApiResponse({
    status: 200,
    description: 'Timeline de execuções',
  })
  async getExecutionTimeline(
    @Param('flowId') flowId: string,
    @Query('days', new ParseIntPipe({ optional: true })) days?: number,
  ) {
    return await this.flowAnalytics.getExecutionTimeline(flowId, days || 30);
  }
}
