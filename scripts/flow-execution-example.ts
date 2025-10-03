#!/usr/bin/env ts-node

/**
 * 🚀 Exemplo de Uso do Sistema de Tracking de Execução de Flows
 * 
 * Este script demonstra como usar o FlowExecutionTracker e FlowAnalytics
 * para monitorar execuções de flows e gerar relatórios.
 */

import { PrismaClient } from '@prisma/client';

// Mock dos serviços para o exemplo
class MockFlowExecutionTracker {
  constructor(private prisma: PrismaClient) {}

  async startFlowExecution(flowId: string) {
    console.log(`🚀 Iniciando execução do flow: ${flowId}`);
    
    const thread = await this.prisma.thread.create({
      data: {
        flowId,
        type: 'flow',
        status: 'running',
        startTime: new Date(),
        context: `Flow Execution: ${flowId}`,
        isActive: true,
        metadata: {
          flowId,
          executionType: 'flow',
          retryCount: 0,
          attemptNumber: 1,
          startTime: new Date().toISOString()
        }
      }
    });
    
    console.log(`✅ Thread criada: ${thread.id}`);
    return thread;
  }

  async trackNodeExecution(threadId: string, nodeData: any) {
    console.log(`📊 Registrando execução do nó: ${nodeData.nodeId}`);
    
    const dialog = await this.prisma.dialog.create({
      data: {
        threadId,
        sessionId: threadId,
        sender: {
          entity: 'flow_node',
          identifier: nodeData.nodeId,
          type: nodeData.nodeType,
          name: `Node ${nodeData.nodeId}`
        },
        destination: {
          entity: 'flow_node',
          identifier: 'next',
          type: 'next'
        },
        content: {
          type: 'flow_event',
          payload: {
            input: nodeData.input,
            output: nodeData.output,
            duration: nodeData.duration,
            status: nodeData.status
          }
        },
        metadata: {
          nodeId: nodeData.nodeId,
          nodeType: nodeData.nodeType,
          executionOrder: await this.getNextExecutionOrder(threadId),
          timestamp: new Date().toISOString()
        },
        timestamp: new Date()
      }
    });
    
    console.log(`✅ Evento do nó registrado: ${dialog.id}`);
    return dialog;
  }

  async completeFlowExecution(threadId: string, status: 'completed' | 'failed') {
    console.log(`🏁 Finalizando execução: ${threadId} com status: ${status}`);
    
    const endTime = new Date();
    
    await this.prisma.thread.update({
      where: { id: threadId },
      data: {
        status,
        endTime,
        duration: await this.calculateDuration(threadId, endTime),
        isActive: status === 'completed',
        metadata: {
          endTime: endTime.toISOString(),
          finalStatus: status,
          duration: await this.calculateDuration(threadId, endTime)
        }
      }
    });
    
    console.log(`✅ Execução finalizada: ${threadId}`);
  }

  async retryFlowExecution(flowId: string, originalThreadId: string) {
    console.log(`🔄 Criando retry para flow: ${flowId}, thread original: ${originalThreadId}`);
    
    const retryThread = await this.prisma.thread.create({
      data: {
        flowId,
        type: 'flow',
        status: 'running',
        startTime: new Date(),
        context: `Flow Retry: ${flowId} (Attempt 2)`,
        isActive: true,
        metadata: {
          flowId,
          executionType: 'flow',
          retryCount: 1,
          attemptNumber: 2,
          originalThreadId,
          parentExecutionId: originalThreadId,
          startTime: new Date().toISOString(),
          isRetry: true
        }
      }
    });
    
    console.log(`✅ Retry thread criada: ${retryThread.id}`);
    return retryThread;
  }

  private async calculateDuration(threadId: string, endTime: Date): Promise<number> {
    const thread = await this.prisma.thread.findUnique({
      where: { id: threadId },
      select: { startTime: true }
    });
    
    if (!thread?.startTime) return 0;
    
    return endTime.getTime() - thread.startTime.getTime();
  }

  private async getNextExecutionOrder(threadId: string): Promise<number> {
    const lastDialog = await this.prisma.dialog.findFirst({
      where: {
        threadId,
        content: { path: ['type'], equals: 'flow_event' }
      },
      orderBy: { createdAt: 'desc' },
      select: {
        metadata: true
      }
    });

    if (!lastDialog) return 1;

    const lastOrder = (lastDialog.metadata as any)?.executionOrder || 0;
    return lastOrder + 1;
  }
}

class MockFlowAnalytics {
  constructor(private prisma: PrismaClient) {}

  async getFlowStats(flowId: string) {
    console.log(`📊 Gerando estatísticas para flow: ${flowId}`);

    const executions = await this.prisma.thread.findMany({
      where: { 
        flowId,
        type: 'flow',
        endTime: { not: null }
      },
      select: {
        status: true,
        duration: true,
        metadata: true
      }
    });

    const originalExecutions = executions.filter(e => !(e.metadata as any)?.isRetry);
    const retryExecutions = executions.filter(e => (e.metadata as any)?.isRetry);
    
    const total = originalExecutions.length;
    const completed = originalExecutions.filter(e => e.status === 'completed').length;
    const failed = originalExecutions.filter(e => e.status === 'failed').length;
    const avgDuration = total > 0 
      ? originalExecutions.reduce((sum, e) => sum + (e.duration || 0), 0) / total 
      : 0;

    const retrySuccessRate = retryExecutions.length > 0 
      ? (retryExecutions.filter(e => e.status === 'completed').length / retryExecutions.length) * 100 
      : 0;

    const stats = {
      total,
      completed,
      failed,
      successRate: total > 0 ? (completed / total) * 100 : 0,
      averageDuration: avgDuration,
      totalRetries: retryExecutions.length,
      retrySuccessRate
    };

    console.log(`✅ Estatísticas geradas: ${JSON.stringify(stats)}`);
    return stats;
  }

  async getNodeExecutionStats(flowId: string) {
    console.log(`📊 Gerando estatísticas por nó para flow: ${flowId}`);

    const executions = await this.prisma.thread.findMany({
      where: { 
        flowId,
        type: 'flow'
      },
      select: { id: true }
    });

    const threadIds = executions.map(e => e.id);

    const nodeEvents = await this.prisma.dialog.findMany({
      where: {
        threadId: { in: threadIds },
        content: { path: ['type'], equals: 'flow_event' }
      },
      select: {
        content: true,
        metadata: true,
        timestamp: true
      }
    });

    const nodeStats = new Map();

    nodeEvents.forEach(event => {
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
          lastExecutedAt: event.timestamp || new Date()
        });
      }

      const stats = nodeStats.get(nodeId);
      stats.executionCount++;
      
      if (payload.status === 'success') {
        stats.successCount++;
      } else if (payload.status === 'error') {
        stats.errorCount++;
      }

      const duration = payload.duration || 0;
      const totalDuration = (stats.averageDuration * (stats.executionCount - 1)) + duration;
      stats.averageDuration = totalDuration / stats.executionCount;

      if (event.timestamp && event.timestamp > stats.lastExecutedAt) {
        stats.lastExecutedAt = event.timestamp;
      }
    });

    return Array.from(nodeStats.values());
  }

  async getExecutionTimeline(flowId: string, days: number = 30) {
    console.log(`📈 Gerando timeline de execuções para flow: ${flowId} (${days} dias)`);

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const executions = await this.prisma.thread.findMany({
      where: { 
        flowId,
        type: 'flow',
        startTime: { gte: startDate }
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
                content: { path: ['type'], equals: 'flow_event' }
              }
            }
          }
        }
      },
      orderBy: { startTime: 'desc' }
    });

    return executions.map(exec => ({
      threadId: exec.id,
      startTime: exec.startTime!,
      endTime: exec.endTime!,
      duration: exec.duration || 0,
      status: exec.status || 'unknown',
      nodeCount: exec._count.dialogs,
      isRetry: (exec.metadata as any)?.isRetry || false
    }));
  }

  async getTopExecutedNodes(flowId: string, limit: number = 10) {
    console.log(`🏆 Buscando top ${limit} nós mais executados do flow: ${flowId}`);

    const nodeStats = await this.getNodeExecutionStats(flowId);
    
    return nodeStats
      .sort((a, b) => b.executionCount - a.executionCount)
      .slice(0, limit);
  }
}

const prisma = new PrismaClient();

async function main() {
  console.log('🚀 Iniciando exemplo de tracking de execução de flows...\n');

  // Inicializar serviços mock
  const flowExecutionTracker = new MockFlowExecutionTracker(prisma);
  const flowAnalytics = new MockFlowAnalytics(prisma);

  try {
    // 1. Buscar um flow existente para teste
    const flow = await prisma.flow.findFirst({
      where: { status: 'active' }
    });

    if (!flow) {
      console.log('❌ Nenhum flow ativo encontrado. Criando flow de exemplo...');
      
      // Criar flow de exemplo
      const exampleFlow = await prisma.flow.create({
        data: {
          name: 'Flow de Exemplo',
          description: 'Flow para demonstração do sistema de tracking',
          status: 'active',
          workspaceId: 'workspace-example', // Ajuste conforme necessário
          definition: {
            nodes: [
              { id: 'node-1', type: 'agent', data: { label: 'Agente 1' } },
              { id: 'node-2', type: 'function', data: { label: 'Função 1' } },
              { id: 'node-3', type: 'condition', data: { label: 'Condição 1' } }
            ],
            edges: [
              { id: 'edge-1', source: 'node-1', target: 'node-2' },
              { id: 'edge-2', source: 'node-2', target: 'node-3' }
            ]
          }
        }
      });
      
      console.log(`✅ Flow de exemplo criado: ${exampleFlow.id}`);
      return await runExample(exampleFlow.id, flowExecutionTracker, flowAnalytics);
    }

    console.log(`📋 Usando flow existente: ${flow.name} (${flow.id})`);
    return await runExample(flow.id, flowExecutionTracker, flowAnalytics);

  } catch (error) {
    console.error('❌ Erro durante execução:', error);
  } finally {
    await prisma.$disconnect();
  }
}

async function runExample(
  flowId: string, 
  flowExecutionTracker: MockFlowExecutionTracker, 
  flowAnalytics: MockFlowAnalytics
) {
  console.log('\n📊 === EXEMPLO DE TRACKING DE EXECUÇÃO ===\n');

  // 2. Iniciar execução do flow
  console.log('1️⃣ Iniciando execução do flow...');
  const thread = await flowExecutionTracker.startFlowExecution(flowId);
  console.log(`✅ Thread criada: ${thread.id}`);

  // 3. Simular execução de nós
  console.log('\n2️⃣ Simulando execução de nós...');
  
  const nodes = [
    { id: 'node-1', type: 'agent', duration: 1500 },
    { id: 'node-2', type: 'function', duration: 800 },
    { id: 'node-3', type: 'condition', duration: 300 }
  ];

  for (const node of nodes) {
    console.log(`   📍 Executando nó: ${node.id} (${node.type})`);
    
    await flowExecutionTracker.trackNodeExecution(thread.id, {
      nodeId: node.id,
      nodeType: node.type,
      input: { message: `Input para ${node.id}` },
      output: { result: `Resultado de ${node.id}` },
      duration: node.duration,
      status: 'success'
    });

    // Simular delay entre nós
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  // 4. Finalizar execução
  console.log('\n3️⃣ Finalizando execução...');
  await flowExecutionTracker.completeFlowExecution(thread.id, 'completed');
  console.log('✅ Execução finalizada com sucesso');

  // 5. Gerar relatórios
  console.log('\n4️⃣ Gerando relatórios...');
  
  // Estatísticas gerais
  const stats = await flowAnalytics.getFlowStats(flowId);
  console.log('\n📊 Estatísticas Gerais:');
  console.log(`   Total de execuções: ${stats.total}`);
  console.log(`   Execuções completadas: ${stats.completed}`);
  console.log(`   Execuções falhadas: ${stats.failed}`);
  console.log(`   Taxa de sucesso: ${stats.successRate.toFixed(2)}%`);
  console.log(`   Duração média: ${stats.averageDuration}ms`);
  console.log(`   Total de retries: ${stats.totalRetries}`);
  console.log(`   Taxa de sucesso em retries: ${stats.retrySuccessRate.toFixed(2)}%`);

  // Estatísticas por nó
  const nodeStats = await flowAnalytics.getNodeExecutionStats(flowId);
  console.log('\n📊 Estatísticas por Nó:');
  nodeStats.forEach(node => {
    console.log(`   ${node.nodeId} (${node.nodeType}):`);
    console.log(`     Execuções: ${node.executionCount}`);
    console.log(`     Sucessos: ${node.successCount}`);
    console.log(`     Erros: ${node.errorCount}`);
    console.log(`     Duração média: ${node.averageDuration.toFixed(0)}ms`);
  });

  // Timeline de execuções
  const timeline = await flowAnalytics.getExecutionTimeline(flowId, 7);
  console.log('\n📈 Timeline (últimos 7 dias):');
  timeline.forEach(exec => {
    console.log(`   ${exec.threadId}: ${exec.status} (${exec.duration}ms, ${exec.nodeCount} nós)`);
  });

  // 6. Simular retry (opcional)
  console.log('\n5️⃣ Simulando retry...');
  
  // Criar uma execução que falha
  const failedThread = await flowExecutionTracker.startFlowExecution(flowId);
  await flowExecutionTracker.trackNodeExecution(failedThread.id, {
    nodeId: 'node-1',
    nodeType: 'agent',
    input: { message: 'Input que vai falhar' },
    output: { error: 'Erro simulado' },
    duration: 500,
    status: 'error'
  });
  await flowExecutionTracker.completeFlowExecution(failedThread.id, 'failed');

  // Criar retry
  const retryThread = await flowExecutionTracker.retryFlowExecution(flowId, failedThread.id);
  await flowExecutionTracker.trackNodeExecution(retryThread.id, {
    nodeId: 'node-1',
    nodeType: 'agent',
    input: { message: 'Input corrigido' },
    output: { result: 'Sucesso no retry' },
    duration: 600,
    status: 'success'
  });
  await flowExecutionTracker.completeFlowExecution(retryThread.id, 'completed');

  console.log('✅ Retry simulado com sucesso');

  // 7. Relatórios finais
  console.log('\n6️⃣ Relatórios finais...');
  
  const finalStats = await flowAnalytics.getFlowStats(flowId);
  console.log('\n📊 Estatísticas Finais:');
  console.log(`   Total de execuções: ${finalStats.total}`);
  console.log(`   Total de retries: ${finalStats.totalRetries}`);
  console.log(`   Taxa de sucesso geral: ${finalStats.successRate.toFixed(2)}%`);

  const topNodes = await flowAnalytics.getTopExecutedNodes(flowId, 5);
  console.log('\n🏆 Top 5 Nós Mais Executados:');
  topNodes.forEach((node, index) => {
    console.log(`   ${index + 1}. ${node.nodeId} (${node.nodeType}): ${node.executionCount} execuções`);
  });

  console.log('\n🎉 Exemplo concluído com sucesso!');
  console.log('\n💡 Dicas de uso:');
  console.log('   - Use FlowExecutionTracker para rastrear execuções em tempo real');
  console.log('   - Use FlowAnalytics para gerar relatórios e insights');
  console.log('   - Os dados são salvos em Thread (execução) e Dialog (eventos)');
  console.log('   - Metadata permite informações adicionais flexíveis');
}

if (require.main === module) {
  main().catch(console.error);
}
