#!/usr/bin/env ts-node

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const seedProjects = async (workspaces: any[]) => {
  // Encontrar o primeiro workspace disponível
  const targetWorkspace = workspaces.find((w) => w.slug);
  
  if (!targetWorkspace) {
    throw new Error('Nenhum workspace encontrado');
  }

  console.log(`📋 Criando projects para o workspace ${targetWorkspace.name}...`);

  const projectsData = [
    {
      name: `Funil ${targetWorkspace.name}`,
      description: 'Acompanhamento de oportunidades de venda e pipeline de vendas',
    },
    {
      name: 'Tarefas do Projeto',
      description: 'Organização de tarefas e atividades da equipe',
    },
    {
      name: 'Suporte ao Cliente',
      description: 'Tickets e solicitações de suporte técnico',
    },
    {
      name: 'Marketing Digital',
      description: 'Campanhas de marketing e gestão de tráfego',
    },
    {
      name: 'Desenvolvimento de Agentes',
      description: 'Criação e configuração de agentes de IA',
    },
  ];

  for (const projectData of projectsData) {
    // Verificar se o project já existe no workspace
    const existingProject = await prisma.project.findFirst({
      where: {
        name: projectData.name,
        workspaceId: targetWorkspace.id,
      },
    });

    let project;
    if (existingProject) {
      console.log(
        `⏭️ Project "${projectData.name}" já existe no workspace ${targetWorkspace.name}, pulando...`,
      );
      project = existingProject;
    } else {
      project = await prisma.project.create({
        data: {
          ...projectData,
          workspace: {
            connect: { id: targetWorkspace.id }
          },
          createdByProfile: {
            connect: { id: targetWorkspace.createdById }
          },
        },
      });
      console.log(`✅ Project criado: ${project.name} no workspace ${targetWorkspace.name}`);
    }

    // Criar stages para cada project
    let stageNames: string[];

    switch (projectData.name) {
      case `Funil ${targetWorkspace.name}`:
        stageNames = [
          'Leads',
          'Qualificados',
          'Proposta',
          'Negociação',
          'Fechado',
        ];
        break;
      case 'Tarefas do Projeto':
        stageNames = ['A Fazer', 'Em Andamento', 'Revisão', 'Concluído'];
        break;
      case 'Suporte ao Cliente':
        stageNames = ['Novo', 'Em Análise', 'Em Andamento', 'Resolvido'];
        break;
      case 'Marketing Digital':
        stageNames = [
          'Planejamento',
          'Execução',
          'Monitoramento',
          'Otimização',
        ];
        break;
      case 'Desenvolvimento de Agentes':
        stageNames = ['Requisitos', 'Desenvolvimento', 'Testes', 'Deploy'];
        break;
      default:
        stageNames = ['Novo', 'Em Andamento', 'Concluído'];
    }

    for (let i = 0; i < stageNames.length; i++) {
      // Verificar se o stage já existe no project
      const existingStage = await prisma.projectStage.findFirst({
        where: {
          name: stageNames[i],
          projectId: project.id,
        },
      });

      if (existingStage) {
        console.log(
          `⏭️ Stage "${stageNames[i]}" já existe no project "${project.name}", pulando...`,
        );
      } else {
        await prisma.projectStage.create({
          data: {
            name: stageNames[i],
            order: i,
            projectId: project.id,
          },
        });
        console.log(
          `✅ Stage criado: ${stageNames[i]} no project "${project.name}"`,
        );
      }
    }
  }

  console.log(
    `✅ ${projectsData.length} projects criados com suas stages para o workspace ${targetWorkspace.name}`,
  );
};

// Executar se chamado diretamente
if (require.main === module) {
  console.log('❌ Este arquivo deve ser executado através do seed principal');
  process.exit(1);
}
