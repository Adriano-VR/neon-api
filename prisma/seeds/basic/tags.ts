#!/usr/bin/env ts-node

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const seedTags = async (workspaces: any[]) => {
  // Encontrar o primeiro workspace disponível
  const targetWorkspace = workspaces.find((w) => w.slug);
  
  if (!targetWorkspace) {
    throw new Error('Nenhum workspace encontrado');
  }

  console.log(`🏷️ Criando tags para o workspace ${targetWorkspace.name}...`);

  const createdTags: any[] = [];

  // Definir as 10 tags para o workspace Supersquad
  const tagsData = [
    {
      name: 'urgente',
      color: '#ef4444', // vermelho
    },
    {
      name: 'alta-prioridade',
      color: '#f97316', // laranja
    },
    {
      name: 'média-prioridade',
      color: '#eab308', // amarelo
    },
    {
      name: 'baixa-prioridade',
      color: '#22c55e', // verde
    },
    {
      name: 'bug',
      color: '#dc2626', // vermelho escuro
    },
    {
      name: 'feature',
      color: '#3b82f6', // azul
    },
    {
      name: 'melhoria',
      color: '#8b5cf6', // roxo
    },
    {
      name: 'documentação',
      color: '#06b6d4', // ciano
    },
    {
      name: 'teste',
      color: '#84cc16', // verde lima
    },
    {
      name: 'deploy',
      color: '#f59e0b', // âmbar
    },
  ];

  // Criar cada tag
  for (const tagData of tagsData) {
    console.log(`🏷️ Criando tag: ${tagData.name}...`);

    const tag = await prisma.tag.upsert({
      where: {
        name: tagData.name,
      },
      update: {},
      create: {
        name: tagData.name,
        color: tagData.color,
        workspaceId: targetWorkspace.id,
      },
    });

    createdTags.push(tag);
    console.log(`✅ Tag criada: ${tag.name} (${tag.color})`);
  }

  console.log(
    `✅ Seed de tags concluído! ${createdTags.length} tags criadas para o workspace Supersquad`,
  );

  return createdTags;
};

// Executar se chamado diretamente
if (require.main === module) {
  console.log('❌ Este arquivo deve ser executado através do seed principal');
  process.exit(1);
}
