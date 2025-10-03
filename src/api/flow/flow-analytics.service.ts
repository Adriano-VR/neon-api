import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

export interface FlowStats {
  total: number;
  completed: number;
  failed: number;
  successRate: number;
  averageDuration: number;
  totalRetries: number;
  retrySuccessRate: number;
}

export interface NodeExecutionStats {
  nodeId: string;
  nodeType: string;
  executionCount: number;
  successCount: number;
  errorCount: number;
  averageDuration: number;
  lastExecutedAt: Date;
}

export interface ExecutionTimeline {
  threadId: string;
  startTime: Date;
  endTime: Date;
  duration: number;
  status: string;
  nodeCount: number;
  isRetry: boolean;
}

@Injectable()
export class FlowAnalytics {
  private readonly logger = new Logger(FlowAnalytics.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Obtém estatísticas gerais de um flow
   * @param flowId ID do flow
   * @returns Estatísticas do flow
   */
  async getFlowStats(flowId: string): Promise<FlowStats> {
    this.logger.log(`📊 Gerando estatísticas para flow: ${flowId}`);

    const executions = await this.prisma.thread.findMany({
      where: {
        flowId,
        type: 'GENERIC',
        endTime: { not: null },
      },
      select: {
        status: true,
        duration: true,
        metadata: true,
      },
    });

    const originalExecutions = executions.filter(
      (e) => !(e.metadata as any)?.isRetry,
    );
    const retryExecutions = executions.filter(
      (e) => (e.metadata as any)?.isRetry,
    );

    const total = originalExecutions.length;
    const completed = originalExecutions.filter(
      (e) => e.status === 'COMPLETED',
    ).length;
    const failed = originalExecutions.filter(
      (e) => e.status === 'FAILED',
    ).length;
    const avgDuration =
      total > 0
        ? originalExecutions.reduce((sum, e) => sum + (e.duration || 0), 0) /
          total
        : 0;

    const retrySuccessRate =
      retryExecutions.length > 0
        ? (retryExecutions.filter((e) => e.status === 'COMPLETED').length /
            retryExecutions.length) *
          100
        : 0;

    const stats: FlowStats = {
      total,
      completed,
      failed,
      successRate: total > 0 ? (completed / total) * 100 : 0,
      averageDuration: avgDuration,
      totalRetries: retryExecutions.length,
      retrySuccessRate,
    };

    this.logger.log(`✅ Estatísticas geradas: ${JSON.stringify(stats)}`);
    return stats;
  }

  /**
   * Obtém execuções de um flow
   * @param flowId ID do flow
   * @returns Lista de execuções
   */
  async getFlowExecutions(flowId: string): Promise<any[]> {
    this.logger.log(`📋 Buscando execuções do flow: ${flowId}`);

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
   * Obtém execuções originais (sem retries)
   * @param flowId ID do flow
   * @returns Lista de execuções originais
   */
  async getOriginalFlowExecutions(flowId: string): Promise<any[]> {
    this.logger.log(`📋 Buscando execuções originais do flow: ${flowId}`);

    return await this.prisma.thread.findMany({
      where: {
        flowId,
        type: 'GENERIC',
        metadata: {
          path: ['isRetry'],
          equals: false,
        },
      },
      orderBy: { startTime: 'desc' },
      include: {
        flow: true,
      },
    });
  }

  /**
   * Obtém retries de uma execução específica
   * @param originalThreadId ID da thread original
   * @returns Lista de retries
   */
  async getRetriesForExecution(originalThreadId: string): Promise<any[]> {
    this.logger.log(`🔄 Buscando retries para execução: ${originalThreadId}`);

    return await this.prisma.thread.findMany({
      where: {
        metadata: {
          path: ['originalThreadId'],
          equals: originalThreadId,
        },
      },
      orderBy: { startTime: 'asc' },
      include: {
        flow: true,
      },
    });
  }

  /**
   * Obtém eventos de uma execução específica
   * @param threadId ID da thread
   * @returns Lista de eventos
   */
  async getExecutionEvents(threadId: string): Promise<any[]> {
    this.logger.log(`📊 Buscando eventos da execução: ${threadId}`);

    return await this.prisma.dialog.findMany({
      where: {
        threadId,
        content: { path: ['type'], equals: 'flow_event' },
      },
      orderBy: { timestamp: 'asc' },
    });
  }

  /**
   * Obtém estatísticas de execução por nó
   * @param flowId ID do flow
   * @returns Estatísticas por nó
   */
  async getNodeExecutionStats(flowId: string): Promise<NodeExecutionStats[]> {
    this.logger.log(`📊 Gerando estatísticas por nó para flow: ${flowId}`);

    // Buscar todas as execuções do flow
    const executions = await this.prisma.thread.findMany({
      where: {
        flowId,
        type: 'GENERIC',
      },
      select: { id: true },
    });

    const threadIds = executions.map((e) => e.id);

    // Buscar todos os eventos de nós
    const nodeEvents = await this.prisma.dialog.findMany({
      where: {
        threadId: { in: threadIds },
        content: { path: ['type'], equals: 'flow_event' },
      },
      select: {
        content: true,
        metadata: true,
        timestamp: true,
      },
    });

    // Agrupar por nó
    const nodeStats = new Map<string, NodeExecutionStats>();

    nodeEvents.forEach((event) => {
      const nodeId = (event.metadata as any)?.nodeId;
      const nodeType = (event.metadata as any)?.nodeType;
      const payload = (event.content as any)?.payload;

      if (!nodeId || !payload) return;

      if (!nodeStats.has(nodeId)) {
        nodeStats.set(nodeId, {
          nodeId,
          nodeType: nodeType || 'unknown',
          executionCount: 0,
          successCount: 0,
          errorCount: 0,
          averageDuration: 0,
          lastExecutedAt: event.timestamp || new Date(),
        });
      }

      const stats = nodeStats.get(nodeId)!;
      stats.executionCount++;

      if (payload.status === 'success') {
        stats.successCount++;
      } else if (payload.status === 'ERROR') {
        stats.errorCount++;
      }

      // Calcular duração média
      const duration = payload.duration || 0;
      const totalDuration =
        stats.averageDuration * (stats.executionCount - 1) + duration;
      stats.averageDuration = totalDuration / stats.executionCount;

      // Atualizar último tempo de execução
      if (event.timestamp && event.timestamp > stats.lastExecutedAt) {
        stats.lastExecutedAt = event.timestamp;
      }
    });

    return Array.from(nodeStats.values());
  }

  /**
   * Obtém timeline de execuções
   * @param flowId ID do flow
   * @param days Número de dias para buscar (padrão: 30)
   * @returns Timeline de execuções
   */
  async getExecutionTimeline(
    flowId: string,
    days: number = 30,
  ): Promise<ExecutionTimeline[]> {
    this.logger.log(
      `📈 Gerando timeline de execuções para flow: ${flowId} (${days} dias)`,
    );

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const executions = await this.prisma.thread.findMany({
      where: {
        flowId,
        type: 'GENERIC',
        startTime: { gte: startDate },
      },
      select: {
        id: true,
        startTime: true,
        endTime: true,
        duration: true,
        status: true,
        metadata: true,
        _count: {
          select: {
            dialogs: {
              where: {
                content: { path: ['type'], equals: 'flow_event' },
              },
            },
          },
        },
      },
      orderBy: { startTime: 'desc' },
    });

    return executions.map((exec) => ({
      threadId: exec.id,
      startTime: exec.startTime!,
      endTime: exec.endTime!,
      duration: exec.duration || 0,
      status: exec.status || 'unknown',
      nodeCount: (exec as any)._count.dialogs,
      isRetry: (exec.metadata as any)?.isRetry || false,
    }));
  }

  /**
   * Obtém execuções em andamento
   * @param flowId ID do flow
   * @returns Lista de execuções em andamento
   */
  async getRunningExecutions(flowId: string): Promise<any[]> {
    this.logger.log(`🏃 Buscando execuções em andamento do flow: ${flowId}`);

    return await this.prisma.thread.findMany({
      where: {
        flowId,
        type: 'GENERIC',
        status: 'RUNNING',
      },
      orderBy: { startTime: 'desc' },
      include: {
        flow: true,
      },
    });
  }

  /**
   * Obtém execuções por período
   * @param flowId ID do flow
   * @param startDate Data inicial
   * @param endDate Data final
   * @returns Lista de execuções no período
   */
  async getExecutionsByPeriod(
    flowId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<any[]> {
    this.logger.log(
      `📅 Buscando execuções do flow: ${flowId} entre ${startDate} e ${endDate}`,
    );

    return await this.prisma.thread.findMany({
      where: {
        flowId,
        type: 'GENERIC',
        startTime: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: { startTime: 'desc' },
      include: {
        flow: true,
      },
    });
  }

  /**
   * Obtém top nós mais executados
   * @param flowId ID do flow
   * @param limit Limite de resultados (padrão: 10)
   * @returns Top nós mais executados
   */
  async getTopExecutedNodes(
    flowId: string,
    limit: number = 10,
  ): Promise<any[]> {
    this.logger.log(
      `🏆 Buscando top ${limit} nós mais executados do flow: ${flowId}`,
    );

    const nodeStats = await this.getNodeExecutionStats(flowId);

    return nodeStats
      .sort((a, b) => b.executionCount - a.executionCount)
      .slice(0, limit);
  }

  /**
   * Obtém nós com mais erros
   * @param flowId ID do flow
   * @param limit Limite de resultados (padrão: 10)
   * @returns Nós com mais erros
   */
  async getTopErrorNodes(flowId: string, limit: number = 10): Promise<any[]> {
    this.logger.log(
      `❌ Buscando top ${limit} nós com mais erros do flow: ${flowId}`,
    );

    const nodeStats = await this.getNodeExecutionStats(flowId);

    return nodeStats
      .filter((node) => node.errorCount > 0)
      .sort((a, b) => b.errorCount - a.errorCount)
      .slice(0, limit);
  }
}
