import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { v4 as uuidv4 } from 'uuid';

export interface NodeExecutionData {
  nodeId: string;
  nodeType: string;
  input: any;
  output: any;
  duration: number;
  status: 'success' | 'ERROR' | 'skipped';
}

export interface FlowExecutionMetadata {
  flowId: string;
  executionType: 'flow';
  retryCount?: number;
  attemptNumber?: number;
  startTime?: string;
  endTime?: string;
  finalStatus?: string;
  duration?: number;
  originalThreadId?: string;
  parentExecutionId?: string;
  isRetry?: boolean;
}

@Injectable()
export class FlowExecutionTracker {
  private readonly logger = new Logger(FlowExecutionTracker.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Inicia uma nova execução de flow
   * @param flowId ID do flow a ser executado
   * @returns Thread criada para a execução
   */
  async startFlowExecution(flowId: string): Promise<any> {
    this.logger.log(`🚀 Iniciando execução do flow: ${flowId}`);

    const thread = await this.prisma.thread.create({
      data: {
        flowId,
        type: 'GENERIC',
        status: 'RUNNING',
        startTime: new Date(),
        context: `Flow Execution: ${flowId}`,
        metadata: {
          flowId,
          executionType: 'flow',
          retryCount: 0,
          attemptNumber: 1,
          startTime: new Date().toISOString(),
        },
      },
    });

    this.logger.log(`✅ Thread criada para execução: ${thread.id}`);
    return thread;
  }

  /**
   * Cria uma nova tentativa de execução (retry)
   * @param flowId ID do flow
   * @param originalThreadId ID da thread original que falhou
   * @returns Nova thread para retry
   */
  async retryFlowExecution(
    flowId: string,
    originalThreadId: string,
  ): Promise<any> {
    this.logger.log(
      `🔄 Criando retry para flow: ${flowId}, thread original: ${originalThreadId}`,
    );

    // Buscar thread original
    const originalThread = await this.prisma.thread.findUnique({
      where: { id: originalThreadId },
    });

    if (!originalThread) {
      throw new Error('Original execution not found');
    }

    const retryCount = ((originalThread.metadata as any)?.retryCount || 0) + 1;
    const attemptNumber =
      ((originalThread.metadata as any)?.attemptNumber || 1) + 1;

    // Criar nova thread para retry (nova sessão)
    const retryThread = await this.prisma.thread.create({
      data: {
        flowId,
        type: 'GENERIC',
        status: 'RUNNING',
        startTime: new Date(),
        context: `Flow Retry: ${flowId} (Attempt ${attemptNumber})`,
        metadata: {
          flowId,
          executionType: 'flow',
          retryCount,
          attemptNumber,
          originalThreadId,
          parentExecutionId: originalThread.id,
          startTime: new Date().toISOString(),
          isRetry: true,
        },
      },
    });

    this.logger.log(`✅ Retry thread criada: ${retryThread.id}`);
    return retryThread;
  }

  /**
   * Finaliza uma execução de flow
   * @param threadId ID da thread da execução
   * @param status Status final da execução
   */
  async completeFlowExecution(
    threadId: string,
    status: 'COMPLETED' | 'failed',
  ): Promise<void> {
    this.logger.log(
      `🏁 Finalizando execução: ${threadId} com status: ${status}`,
    );

    const endTime = new Date();

    await this.prisma.thread.update({
      where: { id: threadId },
      data: {
        status: status === 'failed' ? 'FAILED' : status,
        endTime,
        duration: await this.calculateDuration(threadId, endTime),
        metadata: {
          ...(await this.getCurrentMetadata(threadId)),
          endTime: endTime.toISOString(),
          finalStatus: status,
          duration: await this.calculateDuration(threadId, endTime),
        },
      },
    });

    this.logger.log(`✅ Execução finalizada: ${threadId}`);
  }

  /**
   * Registra a execução de um nó específico
   * @param threadId ID da thread da execução
   * @param nodeData Dados da execução do nó
   * @returns Dialog criado para o evento
   */
  async trackNodeExecution(
    threadId: string,
    nodeData: NodeExecutionData,
  ): Promise<any> {
    this.logger.log(
      `📊 Registrando execução do nó: ${nodeData.nodeId} na thread: ${threadId}`,
    );

    const dialog = await this.prisma.dialog.create({
      data: {
        threadId,
        sessionId: threadId, // Usar threadId como sessionId
        sender: {
          entity: 'flow_node',
          identifier: nodeData.nodeId,
          type: nodeData.nodeType,
          name: `Node ${nodeData.nodeId}`,
        },
        destination: {
          entity: 'flow_node',
          identifier: 'next',
          type: 'next',
        },
        content: {
          type: 'flow_event',
          payload: {
            input: nodeData.input,
            output: nodeData.output,
            duration: nodeData.duration,
            status: nodeData.status,
          },
        },
        metadata: {
          nodeId: nodeData.nodeId,
          nodeType: nodeData.nodeType,
          executionOrder: await this.getNextExecutionOrder(threadId),
          timestamp: new Date().toISOString(),
        },
        timestamp: new Date(),
      },
    });

    this.logger.log(`✅ Evento do nó registrado: ${dialog.id}`);
    return dialog;
  }

  /**
   * Calcula a duração de uma execução
   * @param threadId ID da thread
   * @param endTime Tempo de fim
   * @returns Duração em milissegundos
   */
  private async calculateDuration(
    threadId: string,
    endTime: Date,
  ): Promise<number> {
    const thread = await this.prisma.thread.findUnique({
      where: { id: threadId },
      select: { startTime: true },
    });

    if (!thread?.startTime) return 0;

    return endTime.getTime() - thread.startTime.getTime();
  }

  /**
   * Obtém os metadados atuais de uma thread
   * @param threadId ID da thread
   * @returns Metadados atuais
   */
  private async getCurrentMetadata(
    threadId: string,
  ): Promise<FlowExecutionMetadata> {
    const thread = await this.prisma.thread.findUnique({
      where: { id: threadId },
      select: { metadata: true },
    });
    return (thread?.metadata as any) || {};
  }

  /**
   * Obtém a próxima ordem de execução para um nó
   * @param threadId ID da thread
   * @returns Próxima ordem
   */
  private async getNextExecutionOrder(threadId: string): Promise<number> {
    const lastDialog = await this.prisma.dialog.findFirst({
      where: {
        threadId,
        content: { path: ['type'], equals: 'flow_event' },
      },
      orderBy: { createdAt: 'desc' },
      select: {
        metadata: true,
      },
    });

    if (!lastDialog) return 1;

    const lastOrder = (lastDialog.metadata as any)?.executionOrder || 0;
    return lastOrder + 1;
  }

  /**
   * Obtém uma execução por ID
   * @param threadId ID da thread
   * @returns Thread da execução
   */
  async getExecutionById(threadId: string): Promise<any> {
    return await this.prisma.thread.findUnique({
      where: { id: threadId },
      include: {
        flow: true,
        dialogs: {
          where: {
            content: { path: ['type'], equals: 'flow_event' },
          },
          orderBy: { timestamp: 'asc' },
        },
      },
    });
  }

  /**
   * Obtém todas as execuções de um flow
   * @param flowId ID do flow
   * @returns Lista de execuções
   */
  async getFlowExecutions(flowId: string): Promise<any[]> {
    return await this.prisma.thread.findMany({
      where: {
        flowId,
        type: 'GENERIC',
      },
      orderBy: { startTime: 'desc' },
      include: {
        flow: true,
      },
    });
  }

  /**
   * Atualiza metadados de uma execução
   * @param threadId ID da thread
   * @param metadata Novos metadados
   */
  async updateExecutionMetadata(
    threadId: string,
    metadata: any,
  ): Promise<void> {
    this.logger.log(`📝 Atualizando metadados da execução: ${threadId}`);

    const currentMetadata = await this.getCurrentMetadata(threadId);

    await this.prisma.thread.update({
      where: { id: threadId },
      data: {
        metadata: {
          ...currentMetadata,
          ...metadata,
        },
      },
    });

    this.logger.log(`✅ Metadados atualizados: ${threadId}`);
  }
}
