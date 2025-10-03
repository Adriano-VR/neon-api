#!/usr/bin/env ts-node

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function cleanupDuplicateBoards() {
  console.log('🧹 Iniciando limpeza de boards duplicados...');

  try {
    // Buscar todos os workspaces
    const workspaces = await prisma.workspace.findMany({
      include: {
        boards: {
          include: {
            lists: true,
          },
        },
      },
    });

    console.log(`📊 Encontrados ${workspaces.length} workspaces`);

    for (const workspace of workspaces) {
      console.log(`\n🏢 Processando workspace: ${workspace.name}`);
      console.log(`   Boards encontrados: ${workspace.boards.length}`);

      // Agrupar boards por nome
      const boardsByName = new Map<string, any[]>();
      
      workspace.boards.forEach(board => {
        if (!boardsByName.has(board.name)) {
          boardsByName.set(board.name, []);
        }
        boardsByName.get(board.name)!.push(board);
      });

      // Identificar e remover duplicatas
      for (const [boardName, boards] of boardsByName) {
        if (boards.length > 1) {
          console.log(`   ⚠️ Encontrados ${boards.length} boards com nome "${boardName}"`);
          
          // Manter o primeiro board e remover os outros
          const [keepBoard, ...duplicateBoards] = boards;
          
          console.log(`   ✅ Mantendo board ID: ${keepBoard.id}`);
          
          for (const duplicateBoard of duplicateBoards) {
            console.log(`   🗑️ Removendo board duplicado ID: ${duplicateBoard.id}`);
            
            // Remover o board duplicado (as listas serão removidas automaticamente por cascade)
            await prisma.board.delete({
              where: { id: duplicateBoard.id },
            });
          }
        } else {
          console.log(`   ✅ Board "${boardName}" não tem duplicatas`);
        }
      }
    }

    console.log('\n✅ Limpeza de boards duplicados concluída!');
    
    // Mostrar resumo final
    const finalWorkspaces = await prisma.workspace.findMany({
      include: {
        boards: true,
      },
    });

    console.log('\n📊 Resumo final:');
    for (const workspace of finalWorkspaces) {
      console.log(`   ${workspace.name}: ${workspace.boards.length} boards`);
    }

  } catch (error) {
    console.error('❌ Erro durante a limpeza:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  cleanupDuplicateBoards()
    .then(() => {
      console.log('✅ Script de limpeza concluído!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Erro no script:', error);
      process.exit(1);
    });
}

export { cleanupDuplicateBoards };
