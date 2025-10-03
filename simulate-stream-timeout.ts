#!/usr/bin/env ts-node

/**
 * Script para simular timeout de stream
 * 
 * Este script cria uma task que irá falhar por timeout,
 * permitindo testar o comportamento do sistema.
 */

import axios from 'axios';

const BACKEND_URL = 'http://localhost:8080';

async function createTimeoutTestTask() {
  console.log('🧪 Criando task de teste para simular timeout...');

  // Task que irá falhar por timeout (agente inexistente)
  const taskData = {
    name: 'Teste Timeout Stream',
    description: 'Task para testar timeout de stream',
    instructions: 'Esta task deve falhar por timeout de stream',
    status: 'ACTIVE',
    agentId: 'non-existent-agent', // Agente inexistente para causar timeout
    threadType: 'SINGLE',
    frequency: null // Execução única
  };

  try {
    const response = await axios.post(`${BACKEND_URL}/tasks`, taskData, {
      headers: {
        'Authorization': 'Bearer YOUR_JWT_TOKEN', // Substitua pelo token real
        'Content-Type': 'application/json'
      }
    });

    const task = response.data;
    console.log('✅ Task criada:', task.id);
    return task.id;

  } catch (error) {
    console.error('❌ Erro ao criar task:', error.response?.data || error.message);
    throw error;
  }
}

async function executeTaskAndMonitor(taskId: string) {
  console.log('🚀 Executando task e monitorando timeout...');

  try {
    // Executar task
    const executeResponse = await axios.post(`${BACKEND_URL}/tasks/${taskId}/execute`, {}, {
      headers: {
        'Authorization': 'Bearer YOUR_JWT_TOKEN',
      }
    });

    console.log('✅ Task agendada:', executeResponse.data);

    // Monitorar execução por 5 minutos
    const maxAttempts = 30; // 5 minutos com verificações a cada 10 segundos
    let attempts = 0;

    while (attempts < maxAttempts) {
      await new Promise(resolve => setTimeout(resolve, 10000)); // 10 segundos
      attempts++;

      try {
        // Verificar status da fila
        const queueResponse = await axios.get(`${BACKEND_URL}/tasks/queue/status`);
        const queueStatus = queueResponse.data;

        console.log(`⏱️ Tentativa ${attempts}/${maxAttempts}:`);
        console.log('  - Execuções rodando:', queueStatus.runningExecutions?.length || 0);
        
        // Verificar se há execuções rodando há muito tempo
        const runningExecutions = queueStatus.runningExecutions || [];
        runningExecutions.forEach((exec: any) => {
          const runningTime = Date.now() - new Date(exec.startedAt).getTime();
          console.log(`  - Execução ${exec.id}: rodando há ${Math.round(runningTime / 1000)}s`);
        });

        // Se não há execuções rodando, pode ter falhado
        if (runningExecutions.length === 0) {
          console.log('✅ Não há execuções rodando - task pode ter falhado ou completado');
          break;
        }

      } catch (error) {
        console.log('⚠️ Erro ao verificar status:', error.message);
      }
    }

  } catch (error) {
    console.error('❌ Erro durante execução:', error.response?.data || error.message);
  }
}

async function checkTaskExecutions(taskId: string) {
  console.log('📋 Verificando execuções da task...');

  try {
    const response = await axios.get(`${BACKEND_URL}/tasks/${taskId}`, {
      headers: {
        'Authorization': 'Bearer YOUR_JWT_TOKEN',
      }
    });

    const task = response.data;
    const executions = task.executions || [];

    console.log(`📊 Task "${task.name}" - ${executions.length} execuções:`);
    
    executions.forEach((exec: any, index: number) => {
      const status = exec.status;
      const duration = exec.endedAt 
        ? Math.round((new Date(exec.endedAt).getTime() - new Date(exec.startedAt).getTime()) / 1000)
        : 'Em execução';
      
      console.log(`  ${index + 1}. Status: ${status}, Duração: ${duration}s`);
      
      if (exec.error) {
        console.log(`     Erro: ${exec.error}`);
      }
      
      if (exec.status === 'FAILED' && exec.error?.includes('timeout')) {
        console.log('🎯 ✅ Timeout detectado com sucesso!');
      }
    });

  } catch (error) {
    console.error('❌ Erro ao verificar execuções:', error.response?.data || error.message);
  }
}

async function main() {
  console.log('🧪 Iniciando simulação de timeout de stream...\n');

  try {
    // 1. Criar task de teste
    const taskId = await createTimeoutTestTask();

    // 2. Executar e monitorar
    await executeTaskAndMonitor(taskId);

    // 3. Verificar resultados
    await checkTaskExecutions(taskId);

    console.log('\n✅ Simulação concluída!');
    console.log('💡 Verifique os logs do backend para detalhes do timeout.');

  } catch (error) {
    console.error('❌ Erro durante simulação:', error.message);
    process.exit(1);
  }
}

// Executar simulação
main().catch(error => {
  console.error('❌ Erro fatal:', error);
  process.exit(1);
});
