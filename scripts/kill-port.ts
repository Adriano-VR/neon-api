#!/usr/bin/env tsx

import { exec } from 'child_process';
import { promisify } from 'util';
import * as dotenv from 'dotenv';
import * as path from 'path';

const execAsync = promisify(exec);

// Carrega as variáveis de ambiente
dotenv.config({ path: path.join(process.cwd(), '.env') });

async function killProcessOnPort(port: number): Promise<void> {
  try {
    console.log(`🔍 Verificando se há processos na porta ${port}...`);
    
    // Encontra processos usando a porta
    const { stdout } = await execAsync(`lsof -ti:${port}`);
    
    if (stdout.trim()) {
      const pids = stdout.trim().split('\n');
      console.log(`🚨 Encontrados ${pids.length} processo(s) na porta ${port}`);
      
      // Mata cada processo encontrado
      for (const pid of pids) {
        try {
          await execAsync(`kill -9 ${pid}`);
          console.log(`💀 Processo ${pid} finalizado com sucesso`);
        } catch (error) {
          console.log(`⚠️ Erro ao finalizar processo ${pid}:`, error);
        }
      }
      
      // Aguarda um pouco para garantir que a porta seja liberada
      await new Promise(resolve => setTimeout(resolve, 1000));
      console.log(`✅ Porta ${port} liberada com sucesso!`);
    } else {
      console.log(`✅ Porta ${port} já está livre`);
    }
  } catch (error) {
    // Se não há processos na porta, lsof retorna erro, mas isso é normal
    console.log(`✅ Porta ${port} está livre`);
  }
}

async function main(): Promise<void> {
  const port = parseInt(process.env.PORT || '3001', 10);
  
  console.log(`🚀 Iniciando limpeza da porta ${port}...`);
  
  await killProcessOnPort(port);
  
  console.log(`🎯 Pronto para iniciar o servidor na porta ${port}!`);
}

main().catch(console.error);

