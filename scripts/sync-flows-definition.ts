#!/usr/bin/env ts-node

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function syncFlowsDefinition() {
  console.log('🔄 Sincronizando definition com nodes/edges...');

  try {
    // Buscar flows que têm definition mas não têm nodes
    const flowsToSync = await prisma.flow.findMany({
      where: {
        definition: { not: null as any },
        nodes: { none: {} }
      },
      select: { id: true, name: true, definition: true }
    });

    console.log(`📊 Encontrados ${flowsToSync.length} flows para sincronizar`);

    for (const flow of flowsToSync) {
      try {
        const definition = flow.definition as any;
        if (definition?.nodes?.length > 0) {
          console.log(`🔄 Sincronizando flow: ${flow.name} (${flow.id})`);

          // Usar transação para garantir consistência
          await prisma.$transaction(async (tx) => {
            // 1. Deletar edges existentes (se houver)
            await tx.edge.deleteMany({
              where: { flowId: flow.id }
            });

            // 2. Deletar nodes existentes (se houver)
            await tx.node.deleteMany({
              where: { flowId: flow.id }
            });

            // 3. Criar nodes
            for (const nodeData of definition.nodes) {
              await tx.node.create({
                data: {
                  id: nodeData.id,
                  type: nodeData.type,
                  data: {
                    ...nodeData,
                    id: undefined,
                    type: undefined
                  },
                  flowId: flow.id
                }
              });
            }

            // 4. Criar edges
            for (const edgeData of definition.edges || []) {
              await tx.edge.create({
                data: {
                  id: edgeData.id,
                  sourceId: edgeData.source,
                  targetId: edgeData.target,
                  flowId: flow.id,
                  type: edgeData.type || 'smoothstep',
                  animated: edgeData.animated || true,
                  style: edgeData.style || { stroke: '#64748b', strokeWidth: 2 },
                  markerEnd: edgeData.markerEnd || {
                    type: 'arrowclosed',
                    color: '#64748b',
                    width: 20,
                    height: 20
                  },
                  label: edgeData.label,
                  labelStyle: edgeData.labelStyle,
                  labelBgStyle: edgeData.labelBgStyle,
                  labelBgPadding: edgeData.labelBgPadding,
                  labelBgBorderRadius: edgeData.labelBgBorderRadius || 4
                }
              });
            }
          });

          console.log(`✅ Flow sincronizado: ${flow.name} (${definition.nodes.length} nodes, ${definition.edges?.length || 0} edges)`);
        }
      } catch (error) {
        console.error(`❌ Erro ao sincronizar flow ${flow.id}:`, error);
      }
    }

    console.log('🎉 Sincronização concluída!');

  } catch (error) {
    console.error('❌ Erro na sincronização:', error);
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  syncFlowsDefinition();
}
