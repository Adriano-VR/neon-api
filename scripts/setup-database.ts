#!/usr/bin/env tsx

/**
 * 🚀 Script para configurar o banco de dados
 * 
 * Este script garante que todas as extensões necessárias estejam habilitadas
 * antes de executar as migrações do Prisma.
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function setupDatabase() {
  console.log('🔧 Configurando banco de dados...');
  
  try {
    // Habilitar extensão pgvector
    console.log('📦 Habilitando extensão pgvector...');
    await prisma.$executeRaw`CREATE EXTENSION IF NOT EXISTS vector;`;
    console.log('✅ Extensão pgvector habilitada com sucesso!');
    
    // Verificar se a extensão foi criada
    const extensions = await prisma.$queryRaw`
      SELECT extname FROM pg_extension WHERE extname = 'vector';
    `;
    
    if (Array.isArray(extensions) && extensions.length > 0) {
      console.log('🎉 Extensão pgvector confirmada no banco de dados!');
    } else {
      console.log('⚠️ Extensão pgvector não encontrada, mas tentativa foi feita.');
    }
    
  } catch (error) {
    console.error('❌ Erro ao configurar banco de dados:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  setupDatabase();
}

export { setupDatabase };
