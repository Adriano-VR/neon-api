import {
  Controller,
  Post,
  Param,
  Body,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/jwt.auth.guard';
import {
  FlowExecutionTracker,
  NodeExecutionData,
} from './flow-execution-tracker.service';

export class ExecuteFlowDto {
  input?: any;
  metadata?: any;
}

export class TrackNodeExecutionDto {
  nodeId: string;
  nodeType: string;
  input: any;
  output: any;
  duration: number;
  status: 'success' | 'ERROR' | 'skipped';
}

@ApiTags('Flow Execution')
@Controller('flows/:flowId/execute')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('api-key')
export class FlowExecutionController {
  constructor(private readonly flowExecutionTracker: FlowExecutionTracker) {}

  @Post('start')
  @ApiOperation({ summary: 'Iniciar execução de um flow' })
  @ApiParam({ name: 'flowId', description: 'ID do flow' })
  @ApiResponse({
    status: 201,
    description: 'Execução iniciada',
    schema: {
      example: {
        id: 'thread-uuid',
        flowId: 'flow-uuid',
        type: 'flow',
        status: 'running',
        startTime: '2024-01-01T00:00:00.000Z',
        context: 'Flow Execution: flow-uuid',
        isActive: true,
      },
    },
  })
  async startFlowExecution(
    @Param('flowId') flowId: string,
    @Body() executeFlowDto: ExecuteFlowDto,
  ) {
    const thread = await this.flowExecutionTracker.startFlowExecution(flowId);

    // Adicionar dados de entrada aos metadados se fornecidos
    if (executeFlowDto.input || executeFlowDto.metadata) {
      await this.flowExecutionTracker.updateExecutionMetadata(thread.id, {
        input: executeFlowDto.input,
        ...executeFlowDto.metadata,
      });
    }

    return {
      threadId: thread.id,
      flowId: thread.flowId,
      status: thread.status,
      startTime: thread.startTime,
      message: 'Flow execution started successfully',
    };
  }

  @Post('retry')
  @ApiOperation({ summary: 'Criar retry de uma execução falhada' })
  @ApiParam({ name: 'flowId', description: 'ID do flow' })
  @ApiResponse({
    status: 201,
    description: 'Retry criado',
  })
  async retryFlowExecution(
    @Param('flowId') flowId: string,
    @Body() body: { originalThreadId: string },
  ) {
    if (!body.originalThreadId) {
      throw new BadRequestException('originalThreadId is required');
    }

    const retryThread = await this.flowExecutionTracker.retryFlowExecution(
      flowId,
      body.originalThreadId,
    );

    return {
      threadId: retryThread.id,
      flowId: retryThread.flowId,
      status: retryThread.status,
      startTime: retryThread.startTime,
      originalThreadId: body.originalThreadId,
      message: 'Flow retry created successfully',
    };
  }

  @Post('complete')
  @ApiOperation({ summary: 'Finalizar execução de um flow' })
  @ApiParam({ name: 'flowId', description: 'ID do flow' })
  @ApiResponse({
    status: 200,
    description: 'Execução finalizada',
  })
  async completeFlowExecution(
    @Param('flowId') flowId: string,
    @Body() body: { threadId: string; status: 'COMPLETED' | 'failed' },
  ) {
    if (!body.threadId || !body.status) {
      throw new BadRequestException('threadId and status are required');
    }

    await this.flowExecutionTracker.completeFlowExecution(
      body.threadId,
      body.status,
    );

    return {
      threadId: body.threadId,
      status: body.status,
      message: 'Flow execution completed successfully',
    };
  }

  @Post('track-node')
  @ApiOperation({ summary: 'Registrar execução de um nó' })
  @ApiParam({ name: 'flowId', description: 'ID do flow' })
  @ApiResponse({
    status: 201,
    description: 'Execução do nó registrada',
  })
  async trackNodeExecution(
    @Param('flowId') flowId: string,
    @Body() trackNodeDto: TrackNodeExecutionDto & { threadId: string },
  ) {
    if (!trackNodeDto.threadId) {
      throw new BadRequestException('threadId is required');
    }

    const nodeData: NodeExecutionData = {
      nodeId: trackNodeDto.nodeId,
      nodeType: trackNodeDto.nodeType,
      input: trackNodeDto.input,
      output: trackNodeDto.output,
      duration: trackNodeDto.duration,
      status: trackNodeDto.status,
    };

    const dialog = await this.flowExecutionTracker.trackNodeExecution(
      trackNodeDto.threadId,
      nodeData,
    );

    return {
      dialogId: dialog.id,
      nodeId: trackNodeDto.nodeId,
      status: trackNodeDto.status,
      duration: trackNodeDto.duration,
      message: 'Node execution tracked successfully',
    };
  }

  @Post(':threadId/complete')
  @ApiOperation({ summary: 'Finalizar execução específica por thread ID' })
  @ApiParam({ name: 'flowId', description: 'ID do flow' })
  @ApiParam({ name: 'threadId', description: 'ID da thread da execução' })
  @ApiResponse({
    status: 200,
    description: 'Execução finalizada',
  })
  async completeSpecificExecution(
    @Param('flowId') flowId: string,
    @Param('threadId') threadId: string,
    @Body() body: { status: 'COMPLETED' | 'failed' },
  ) {
    if (!body.status) {
      throw new BadRequestException('status is required');
    }

    await this.flowExecutionTracker.completeFlowExecution(
      threadId,
      body.status,
    );

    return {
      threadId,
      status: body.status,
      message: 'Flow execution completed successfully',
    };
  }
}
