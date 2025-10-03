#!/usr/bin/env ts-node

import { execSync, spawn } from 'child_process';
import { existsSync } from 'fs';
import { join } from 'path';

const COMPOSE_FILE = 'docker-compose.test.yml';
const CONTAINER_NAME = 'supersquad-postgres-test';
const TEST_DB_URL = 'postgresql://postgres:postgres@localhost:5433/supersquad_test';

interface DockerStatus {
  isRunning: boolean;
  isHealthy: boolean;
}

class DockerTestDB {
  private composePath: string;

  constructor() {
    this.composePath = join(process.cwd(), COMPOSE_FILE);
  }

  private runCommand(command: string, options: any = {}): string {
    try {
      return execSync(command, { 
        stdio: 'pipe', 
        encoding: 'utf8',
        cwd: process.cwd(),
        ...options 
      });
    } catch (error: any) {
      if (options.ignoreErrors) {
        return '';
      }
      throw new Error(`Erro ao executar comando: ${command}\n${error.message}`);
    }
  }

  private getContainerStatus(): DockerStatus {
    try {
      const output = this.runCommand(`docker ps --filter "name=${CONTAINER_NAME}" --format "{{.Names}}\t{{.Status}}"`, { ignoreErrors: true });
      
      if (!output.trim()) {
        return { isRunning: false, isHealthy: false };
      }

      const lines = output.trim().split('\n');
      const isRunning = lines.some(line => line.includes(CONTAINER_NAME));
      const isHealthy = lines.some(line => line.includes('healthy'));

      return { isRunning, isHealthy };
    } catch {
      return { isRunning: false, isHealthy: false };
    }
  }

  async start(): Promise<void> {
    console.log('🚀 Iniciando container PostgreSQL para testes...');

    if (!existsSync(this.composePath)) {
      throw new Error(`Arquivo ${COMPOSE_FILE} não encontrado!`);
    }

    const status = this.getContainerStatus();
    
    if (status.isRunning && status.isHealthy) {
      console.log('✅ Container PostgreSQL já está rodando e saudável!');
      return;
    }

    if (status.isRunning && !status.isHealthy) {
      console.log('🔄 Container está rodando mas não está saudável. Reiniciando...');
      this.stop();
    }

    try {
      this.runCommand(`docker-compose -f ${COMPOSE_FILE} up -d`);
      console.log('⏳ Aguardando container ficar saudável...');
      
      // Aguardar até 60 segundos para o container ficar saudável
      let attempts = 0;
      const maxAttempts = 60;
      
      while (attempts < maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, 1000));
        const currentStatus = this.getContainerStatus();
        
        if (currentStatus.isRunning && currentStatus.isHealthy) {
          console.log('✅ Container PostgreSQL iniciado com sucesso!');
          console.log(`📊 URL do banco: ${TEST_DB_URL}`);
          return;
        }
        
        attempts++;
        if (attempts % 10 === 0) {
          console.log(`⏳ Aguardando... (${attempts}s)`);
        }
      }
      
      throw new Error('Timeout: Container não ficou saudável em 60 segundos');
    } catch (error: any) {
      console.error('❌ Erro ao iniciar container:', error.message);
      throw error;
    }
  }

  stop(): void {
    console.log('🛑 Parando container PostgreSQL...');
    try {
      this.runCommand(`docker-compose -f ${COMPOSE_FILE} down`, { ignoreErrors: true });
      console.log('✅ Container PostgreSQL parado!');
    } catch (error: any) {
      console.error('❌ Erro ao parar container:', error.message);
    }
  }

  restart(): void {
    console.log('🔄 Reiniciando container PostgreSQL...');
    this.stop();
    this.start();
  }

  status(): void {
    const status = this.getContainerStatus();
    console.log('📊 Status do container PostgreSQL:');
    console.log(`  - Rodando: ${status.isRunning ? '✅' : '❌'}`);
    console.log(`  - Saudável: ${status.isHealthy ? '✅' : '❌'}`);
    
    if (status.isRunning) {
      console.log(`  - URL: ${TEST_DB_URL}`);
    }
  }

  logs(): void {
    try {
      console.log('📋 Logs do container PostgreSQL:');
      this.runCommand(`docker-compose -f ${COMPOSE_FILE} logs postgres-test`, { stdio: 'inherit' });
    } catch (error: any) {
      console.error('❌ Erro ao obter logs:', error.message);
    }
  }

  clean(): void {
    console.log('🧹 Limpando container e volumes PostgreSQL...');
    try {
      this.runCommand(`docker-compose -f ${COMPOSE_FILE} down -v`, { ignoreErrors: true });
      console.log('✅ Container e volumes removidos!');
    } catch (error: any) {
      console.error('❌ Erro ao limpar:', error.message);
    }
  }
}

async function main() {
  const dockerDB = new DockerTestDB();
  const command = process.argv[2];

  try {
    switch (command) {
      case 'start':
        await dockerDB.start();
        break;
      case 'stop':
        dockerDB.stop();
        break;
      case 'restart':
        await dockerDB.restart();
        break;
      case 'status':
        dockerDB.status();
        break;
      case 'logs':
        dockerDB.logs();
        break;
      case 'clean':
        dockerDB.clean();
        break;
      default:
        console.log('📖 Uso: pnpm run test:docker <comando>');
        console.log('');
        console.log('Comandos disponíveis:');
        console.log('  start   - Inicia o container PostgreSQL');
        console.log('  stop    - Para o container PostgreSQL');
        console.log('  restart - Reinicia o container PostgreSQL');
        console.log('  status  - Mostra o status do container');
        console.log('  logs    - Mostra os logs do container');
        console.log('  clean   - Remove container e volumes');
        break;
    }
  } catch (error: any) {
    console.error('❌ Erro:', error.message);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}
