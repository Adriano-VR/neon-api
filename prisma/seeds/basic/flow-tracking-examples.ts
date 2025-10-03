#!/usr/bin/env ts-node

/**
 * 🚀 Seed para Exemplos de Flow Tracking
 * 
 * Este seed cria exemplos de execuções de flows com sistema de tracking,
 * incluindo threads (sessões) e dialogs (eventos) para demonstrar
 * o sistema de monitoramento e analytics.
 */

import { PrismaClient, Status } from '@prisma/client';

const prisma = new PrismaClient();

async function seedFlowTrackingExamples() {
  console.log('🎯 Criando exemplos de Flow Tracking...\n');

  // 1. Buscar flow de vendas existente
  const salesFlow = await prisma.flow.findFirst({
    where: { name: { contains: 'Vendas' } }
  });

  if (!salesFlow) {
    console.log('❌ Flow de vendas não encontrado. Execute o seed básico primeiro.');
    return;
  }

  console.log(`📋 Usando flow: ${salesFlow.name} (${salesFlow.id})`);

  // 2. Criar múltiplas execuções de exemplo
  const executions = [
    // Execução 1: Sucesso completo
    {
      type: 'flow',
      status: 'completed',
      duration: 2500,
      metadata: {
        executionType: 'flow',
        retryCount: 0,
        attemptNumber: 1,
        isRetry: false,
        customerType: 'enterprise',
        source: 'website'
      },
      nodes: [
        { id: 'node-lead-capture', type: 'trigger', duration: 500, status: 'success' },
        { id: 'node-lead-qualification', type: 'action', duration: 800, status: 'success' },
        { id: 'node-sales-presentation', type: 'action', duration: 1200, status: 'success' }
      ]
    },
    // Execução 2: Falha na qualificação
    {
      type: 'flow',
      status: 'failed',
      duration: 1300,
      metadata: {
        executionType: 'flow',
        retryCount: 0,
        attemptNumber: 1,
        isRetry: false,
        customerType: 'small_business',
        source: 'social_media'
      },
      nodes: [
        { id: 'node-lead-capture', type: 'trigger', duration: 450, status: 'success' },
        { id: 'node-lead-qualification', type: 'action', duration: 850, status: 'error' }
      ]
    },
    // Execução 3: Retry de sucesso
    {
      type: 'flow',
      status: 'completed',
      duration: 3200,
      metadata: {
        executionType: 'flow',
        retryCount: 1,
        attemptNumber: 2,
        isRetry: true,
        originalThreadId: 'to-be-updated',
        customerType: 'small_business',
        source: 'social_media'
      },
      nodes: [
        { id: 'node-lead-capture', type: 'trigger', duration: 400, status: 'success' },
        { id: 'node-lead-qualification', type: 'action', duration: 900, status: 'success' },
        { id: 'node-sales-presentation', type: 'action', duration: 1100, status: 'success' },
        { id: 'node-negotiation', type: 'action', duration: 800, status: 'success' }
      ]
    },
    // Execução 4: Em andamento
    {
      type: 'flow',
      status: 'running',
      duration: null,
      metadata: {
        executionType: 'flow',
        retryCount: 0,
        attemptNumber: 1,
        isRetry: false,
        customerType: 'startup',
        source: 'referral'
      },
      nodes: [
        { id: 'node-lead-capture', type: 'trigger', duration: 300, status: 'success' },
        { id: 'node-lead-qualification', type: 'action', duration: 750, status: 'success' }
      ]
    },
    // Execução 5: Sucesso rápido
    {
      type: 'flow',
      status: 'completed',
      duration: 1800,
      metadata: {
        executionType: 'flow',
        retryCount: 0,
        attemptNumber: 1,
        isRetry: false,
        customerType: 'enterprise',
        source: 'direct'
      },
      nodes: [
        { id: 'node-lead-capture', type: 'trigger', duration: 200, status: 'success' },
        { id: 'node-lead-qualification', type: 'action', duration: 600, status: 'success' },
        { id: 'node-sales-presentation', type: 'action', duration: 1000, status: 'success' }
      ]
    }
  ];

  console.log(`📊 Criando ${executions.length} execuções de exemplo...\n`);

  let createdThreads: any[] = [];

  // 3. Criar threads (execuções) e dialogs (eventos)
  for (let i = 0; i < executions.length; i++) {
    const execution = executions[i];
    const executionNumber = i + 1;
    
    // Calcular tempos baseados na data atual
    const now = new Date();
    const startTime = new Date(now.getTime() - (executions.length - i) * 24 * 60 * 60 * 1000); // Distribuir ao longo de dias
    const endTime = execution.status === 'running' ? null : 
      new Date(startTime.getTime() + (execution.duration || 0));

    console.log(`🚀 Criando execução ${executionNumber}: ${execution.status}`);

    // Criar thread (sessão de execução)
    const thread = await prisma.thread.create({
      data: {
        flowId: salesFlow.id,
        type: execution.type,
        status: execution.status,
        startTime,
        endTime,
        duration: execution.duration,
        context: `Flow Execution ${executionNumber}: ${salesFlow.name}`,
        isActive: execution.status === 'running',
        metadata: {
          ...execution.metadata,
          executionNumber,
          createdBy: 'seed',
          environment: 'development'
        }
      }
    });

    createdThreads.push(thread);
    console.log(`   ✅ Thread criada: ${thread.id}`);

    // Criar dialogs (eventos de nós)
    for (let j = 0; j < execution.nodes.length; j++) {
      const node = execution.nodes[j];
      const nodeExecutionTime = new Date(startTime.getTime() + j * 1000);

      const dialog = await prisma.dialog.create({
        data: {
          threadId: thread.id,
          sessionId: thread.id, // Usar threadId como sessionId para flows
          sender: {
            entity: 'flow_node',
            identifier: node.id,
            type: node.type,
            name: `Node ${node.id}`
          },
          destination: {
            entity: 'flow_node',
            identifier: j < execution.nodes.length - 1 ? execution.nodes[j + 1].id : 'end',
            type: 'next'
          },
          content: {
            type: 'flow_event',
            payload: {
              input: { 
                message: `Input para ${node.id}`,
                executionNumber,
                timestamp: nodeExecutionTime.toISOString()
              },
              output: node.status === 'success' 
                ? { result: `Resultado de ${node.id}`, success: true }
                : { error: `Erro simulado em ${node.id}`, success: false },
              duration: node.duration,
              status: node.status
            }
          },
          metadata: {
            nodeId: node.id,
            nodeType: node.type,
            executionOrder: j + 1,
            timestamp: nodeExecutionTime.toISOString(),
            executionNumber
          },
          timestamp: nodeExecutionTime
        }
      });

      console.log(`     📊 Dialog criado para ${node.id}: ${dialog.id}`);
    }

    // Adicionar delay para simular execuções em momentos diferentes
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  // 4. Atualizar metadata para vincular retry à execução original
  if (createdThreads.length >= 3) {
    const failedThread = createdThreads[1]; // Execução que falhou
    const retryThread = createdThreads[2];  // Retry da execução

    await prisma.thread.update({
      where: { id: retryThread.id },
      data: {
        metadata: {
          ...(retryThread.metadata as any),
          originalThreadId: failedThread.id,
          parentExecutionId: failedThread.id
        }
      }
    });

    console.log(`🔄 Vinculação de retry atualizada: ${retryThread.id} -> ${failedThread.id}`);
  }

  // 5. Criar algumas execuções adicionais para diferentes tipos de cliente
  console.log('\n📈 Criando execuções adicionais para análise...');

  const additionalExecutions = [
    { customerType: 'enterprise', source: 'website', success: true },
    { customerType: 'enterprise', source: 'referral', success: true },
    { customerType: 'small_business', source: 'social_media', success: false },
    { customerType: 'startup', source: 'direct', success: true },
    { customerType: 'startup', source: 'website', success: false },
  ];

  for (const exec of additionalExecutions) {
    const startTime = new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000); // Últimos 7 dias
    const duration = exec.success ? Math.floor(Math.random() * 2000) + 1000 : Math.floor(Math.random() * 1000) + 500;
    const endTime = new Date(startTime.getTime() + duration);

    const thread = await prisma.thread.create({
      data: {
        flowId: salesFlow.id,
        type: 'flow',
        status: exec.success ? 'completed' : 'failed',
        startTime,
        endTime,
        duration,
        context: `Flow Execution: ${salesFlow.name}`,
        isActive: false,
        metadata: {
          executionType: 'flow',
          retryCount: 0,
          attemptNumber: 1,
          isRetry: false,
          customerType: exec.customerType,
          source: exec.source,
          createdBy: 'seed-additional'
        }
      }
    });

    // Criar eventos básicos
    const basicNodes = [
      { id: 'node-lead-capture', type: 'trigger', duration: 300 },
      { id: 'node-lead-qualification', type: 'action', duration: exec.success ? 700 : 200 }
    ];

    for (let i = 0; i < basicNodes.length; i++) {
      const node = basicNodes[i];
      const isLastNode = i === basicNodes.length - 1;
      const nodeStatus = exec.success || !isLastNode ? 'success' : 'error';

      await prisma.dialog.create({
        data: {
          threadId: thread.id,
          sessionId: thread.id,
          sender: {
            entity: 'flow_node',
            identifier: node.id,
            type: node.type,
            name: `Node ${node.id}`
          },
          destination: {
            entity: 'flow_node',
            identifier: 'next',
            type: 'next'
          },
          content: {
            type: 'flow_event',
            payload: {
              input: { message: `Input para ${node.id}` },
              output: nodeStatus === 'success' 
                ? { result: `Resultado de ${node.id}` }
                : { error: `Erro em ${node.id}` },
              duration: node.duration,
              status: nodeStatus
            }
          },
          metadata: {
            nodeId: node.id,
            nodeType: node.type,
            executionOrder: i + 1,
            timestamp: new Date(startTime.getTime() + i * 1000).toISOString()
          },
          timestamp: new Date(startTime.getTime() + i * 1000)
        }
      });
    }
  }

  // 6. Estatísticas finais
  const totalThreads = await prisma.thread.count({
    where: { flowId: salesFlow.id, type: 'flow' }
  });

  const totalDialogs = await prisma.dialog.count({
    where: {
      thread: { flowId: salesFlow.id, type: 'flow' },
      content: { path: ['type'], equals: 'flow_event' }
    }
  });

  const completedExecutions = await prisma.thread.count({
    where: { flowId: salesFlow.id, type: 'flow', status: 'completed' }
  });

  const failedExecutions = await prisma.thread.count({
    where: { flowId: salesFlow.id, type: 'flow', status: 'failed' }
  });

  console.log('\n🎉 Seed de Flow Tracking concluído!');
  console.log('📊 Estatísticas criadas:');
  console.log(`   • Total de execuções: ${totalThreads}`);
  console.log(`   • Total de eventos: ${totalDialogs}`);
  console.log(`   • Execuções completadas: ${completedExecutions}`);
  console.log(`   • Execuções falhadas: ${failedExecutions}`);
  console.log(`   • Taxa de sucesso: ${(completedExecutions / totalThreads * 100).toFixed(1)}%`);
  console.log(`\n💡 Agora você pode testar o sistema de analytics:`);
  console.log(`   • npm run flow:example`);
  console.log(`   • APIs em /flows/${salesFlow.id}/analytics/*`);
  console.log(`   • APIs em /flows/${salesFlow.id}/execute/*\n`);
}

async function main() {
  try {
    await seedFlowTrackingExamples();
  } catch (error) {
    console.error('❌ Erro durante o seed de Flow Tracking:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  main();
}

export { seedFlowTrackingExamples };
