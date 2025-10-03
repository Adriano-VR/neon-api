#!/usr/bin/env ts-node

import { PrismaClient, Status } from '@prisma/client';

const prisma = new PrismaClient();

async function seedSalesWorkflow() {
  console.log('🛒 Criando Workflow de Vendas para o Marco...');

  // 1. Buscar o perfil do Marco
  let marcoProfile = await prisma.profile.findUnique({
    where: { email: 'marco@supersquad.app' },
  });

  if (!marcoProfile) {
    console.log('❌ Perfil do Marco não encontrado. Criando...');
    marcoProfile = await prisma.profile.upsert({
      where: { email: 'marco@supersquad.app' },
      update: {},
      create: {
        id: 'd7cc214d-1ca7-4156-a1cc-dc561f096a13',
        name: 'Marco Sulzbacher',
        email: 'marco@supersquad.app',
        username: 'marco-sulzbacher',
        role: 'ADMIN',
        bio: 'Desenvolvedor e administrador do sistema',
        whatsapp: '+5511777777777',
        gender: 'male',
        birthDate: new Date('1992-12-10'),
        settings: {
          theme: 'dark',
          notifications: false,
          language: 'pt-BR',
        },
      },
    });
    console.log(`✅ Perfil do Marco criado: ${marcoProfile.name}`);
  } else {
    console.log(`✅ Perfil do Marco encontrado: ${marcoProfile.name}`);
  }

  // 2. Buscar workspace do Marco
  let workspace = await prisma.workspace.findFirst({
    where: {
      createdById: marcoProfile.id,
    },
  });

  if (!workspace) {
    console.log('❌ Workspace do Marco não encontrado. Criando...');
    workspace = await prisma.workspace.create({
      data: {
        name: 'Supersquad Workspace',
        description: 'Workspace principal da Supersquad',
        slug: 'supersquad-workspace',
        is_default: true,
        settings: {
          theme: 'dark',
          features: ['sales', 'marketing', 'crm'],
        },
        createdById: marcoProfile.id,
      },
    });
    console.log(`✅ Workspace criado: ${workspace.name}`);

    // Criar vínculo de workspace
    await prisma.workspaceMember.upsert({
      where: {
        profileId_workspaceId: {
          profileId: marcoProfile.id,
          workspaceId: workspace.id,
        },
      },
      update: {},
      create: {
        profileId: marcoProfile.id,
        workspaceId: workspace.id,
        role: 'ADMIN',
        status: 'ACTIVE',
      },
    });
    console.log('✅ Vínculo de workspace criado');
  } else {
    console.log(`✅ Workspace encontrado: ${workspace.name}`);
  }

  // 3. Criar o Flow de Vendas
  console.log('🔧 Criando Flow de Vendas...');

  const salesFlow = await prisma.flow.upsert({
    where: { id: 'sales-flow-001' },
    update: {
      name: 'Funil de Vendas Supersquad',
      description:
        'Workflow automatizado para gerenciar o funil de vendas da Supersquad',
      status: Status.ACTIVE,
      definition: {
        version: '1.0.0',
        name: 'Funil de Vendas Supersquad',
        description: 'Workflow completo de vendas com automação',
        triggers: ['lead_created', 'contact_qualified'],
        steps: [
          {
            id: 'lead_capture',
            name: 'Captura de Lead',
            type: 'trigger',
            description: 'Captura inicial de leads',
          },
          {
            id: 'lead_qualification',
            name: 'Qualificação de Lead',
            type: 'action',
            description: 'Qualifica o lead com base em critérios',
          },
          {
            id: 'sales_presentation',
            name: 'Apresentação Comercial',
            type: 'action',
            description: 'Apresenta proposta comercial',
          },
          {
            id: 'negotiation',
            name: 'Negociação',
            type: 'action',
            description: 'Processo de negociação',
          },
          {
            id: 'closing',
            name: 'Fechamento',
            type: 'action',
            description: 'Fechamento da venda',
          },
        ],
      },
      debugMode: false,
      stream: true,
      streamIntermediateSteps: true,
      storeEvents: true,
      eventsToSkip: [],
    },
    create: {
      id: 'sales-flow-001',
      name: 'Funil de Vendas Supersquad',
      description:
        'Workflow automatizado para gerenciar o funil de vendas da Supersquad',
      status: Status.ACTIVE,
      workspaceId: workspace.id,
      definition: {
        version: '1.0.0',
        name: 'Funil de Vendas Supersquad',
        description: 'Workflow completo de vendas com automação',
        triggers: ['lead_created', 'contact_qualified'],
        steps: [
          {
            id: 'lead_capture',
            name: 'Captura de Lead',
            type: 'trigger',
            description: 'Captura inicial de leads',
          },
          {
            id: 'lead_qualification',
            name: 'Qualificação de Lead',
            type: 'action',
            description: 'Qualifica o lead com base em critérios',
          },
          {
            id: 'sales_presentation',
            name: 'Apresentação Comercial',
            type: 'action',
            description: 'Apresenta proposta comercial',
          },
          {
            id: 'negotiation',
            name: 'Negociação',
            type: 'action',
            description: 'Processo de negociação',
          },
          {
            id: 'closing',
            name: 'Fechamento',
            type: 'action',
            description: 'Fechamento da venda',
          },
        ],
      },
      debugMode: false,
      stream: true,
      streamIntermediateSteps: true,
      storeEvents: true,
      eventsToSkip: [],
    },
  });

  console.log(`✅ Flow criado: ${salesFlow.name} (${salesFlow.id})`);

  // 4. Criar Nodes para o Flow
  const nodes = [
    {
      id: 'node-lead-capture',
      type: 'trigger',
      data: {
        label: 'Captura de Lead',
        description: 'Captura inicial de leads',
        position: { x: 100, y: 100 },
        style: {
          background: '#10b981',
          color: 'white',
          border: '2px solid #059669',
        },
        config: {
          triggerType: 'webhook',
          endpoint: '/api/webhooks/lead-capture',
          method: 'POST',
        },
      },
      flowId: salesFlow.id,
    },
    {
      id: 'node-lead-qualification',
      type: 'action',
      data: {
        label: 'Qualificação',
        description: 'Qualifica o lead com base em critérios',
        position: { x: 300, y: 100 },
        style: {
          background: '#3b82f6',
          color: 'white',
          border: '2px solid #2563eb',
        },
        config: {
          actionType: 'ai_qualification',
          criteria: ['budget', 'authority', 'need', 'timeline'],
          threshold: 0.7,
        },
      },
      flowId: salesFlow.id,
    },
    {
      id: 'node-sales-presentation',
      type: 'action',
      data: {
        label: 'Apresentação',
        description: 'Apresenta proposta comercial',
        position: { x: 500, y: 100 },
        style: {
          background: '#f59e0b',
          color: 'white',
          border: '2px solid #d97706',
        },
        config: {
          actionType: 'presentation',
          template: 'sales_presentation_v1',
          channels: ['email', 'whatsapp'],
        },
      },
      flowId: salesFlow.id,
    },
    {
      id: 'node-negotiation',
      type: 'action',
      data: {
        label: 'Negociação',
        description: 'Processo de negociação',
        position: { x: 700, y: 100 },
        style: {
          background: '#8b5cf6',
          color: 'white',
          border: '2px solid #7c3aed',
        },
        config: {
          actionType: 'negotiation',
          maxRounds: 3,
          autoFollowUp: true,
        },
      },
      flowId: salesFlow.id,
    },
    {
      id: 'node-closing',
      type: 'action',
      data: {
        label: 'Fechamento',
        description: 'Fechamento da venda',
        position: { x: 900, y: 100 },
        style: {
          background: '#ef4444',
          color: 'white',
          border: '2px solid #dc2626',
        },
        config: {
          actionType: 'closing',
          contractGeneration: true,
          paymentProcessing: true,
        },
      },
      flowId: salesFlow.id,
    },
  ];

  // Criar os nodes
  for (const nodeData of nodes) {
    await prisma.node.upsert({
      where: { id: nodeData.id },
      update: {
        type: nodeData.type,
        data: nodeData.data,
      },
      create: {
        id: nodeData.id,
        type: nodeData.type,
        data: nodeData.data,
        flowId: nodeData.flowId,
      },
    });
  }

  console.log(`✅ Nodes criados: ${nodes.length} nodes`);

  // 5. Criar Edges (conexões entre nodes)
  const edges = [
    {
      id: 'edge-1',
      sourceId: 'node-lead-capture',
      targetId: 'node-lead-qualification',
      flowId: salesFlow.id,
      sourceHandle: 'output',
      targetHandle: 'input',
      type: 'smoothstep',
      animated: true,
      style: {
        stroke: '#64748b',
        strokeWidth: 2,
      },
      markerEnd: {
        type: 'arrowclosed',
        color: '#64748b',
        width: 20,
        height: 20,
      },
      label: 'Lead Capturado',
      labelStyle: {
        fill: '#64748b',
        fontSize: 12,
        fontWeight: 500,
      },
    },
    {
      id: 'edge-2',
      sourceId: 'node-lead-qualification',
      targetId: 'node-sales-presentation',
      flowId: salesFlow.id,
      sourceHandle: 'qualified',
      targetHandle: 'input',
      type: 'smoothstep',
      animated: true,
      style: {
        stroke: '#10b981',
        strokeWidth: 2,
      },
      markerEnd: {
        type: 'arrowclosed',
        color: '#10b981',
        width: 20,
        height: 20,
      },
      label: 'Lead Qualificado',
      labelStyle: {
        fill: '#10b981',
        fontSize: 12,
        fontWeight: 500,
      },
    },
    {
      id: 'edge-3',
      sourceId: 'node-sales-presentation',
      targetId: 'node-negotiation',
      flowId: salesFlow.id,
      sourceHandle: 'presented',
      targetHandle: 'input',
      type: 'smoothstep',
      animated: true,
      style: {
        stroke: '#f59e0b',
        strokeWidth: 2,
      },
      markerEnd: {
        type: 'arrowclosed',
        color: '#f59e0b',
        width: 20,
        height: 20,
      },
      label: 'Apresentação Enviada',
      labelStyle: {
        fill: '#f59e0b',
        fontSize: 12,
        fontWeight: 500,
      },
    },
    {
      id: 'edge-4',
      sourceId: 'node-negotiation',
      targetId: 'node-closing',
      flowId: salesFlow.id,
      sourceHandle: 'agreed',
      targetHandle: 'input',
      type: 'smoothstep',
      animated: true,
      style: {
        stroke: '#8b5cf6',
        strokeWidth: 2,
      },
      markerEnd: {
        type: 'arrowclosed',
        color: '#8b5cf6',
        width: 20,
        height: 20,
      },
      label: 'Acordo Alcançado',
      labelStyle: {
        fill: '#8b5cf6',
        fontSize: 12,
        fontWeight: 500,
      },
    },
  ];

  // Criar as edges
  for (const edgeData of edges) {
    await prisma.edge.upsert({
      where: { id: edgeData.id },
      update: {
        sourceId: edgeData.sourceId,
        targetId: edgeData.targetId,
        sourceHandle: edgeData.sourceHandle,
        targetHandle: edgeData.targetHandle,
        type: edgeData.type,
        animated: edgeData.animated,
        style: edgeData.style,
        markerEnd: edgeData.markerEnd,
        label: edgeData.label,
        labelStyle: edgeData.labelStyle,
      },
      create: {
        id: edgeData.id,
        sourceId: edgeData.sourceId,
        targetId: edgeData.targetId,
        flowId: edgeData.flowId,
        sourceHandle: edgeData.sourceHandle,
        targetHandle: edgeData.targetHandle,
        type: edgeData.type,
        animated: edgeData.animated,
        style: edgeData.style,
        markerEnd: edgeData.markerEnd,
        label: edgeData.label,
        labelStyle: edgeData.labelStyle,
      },
    });
  }

  console.log(`✅ Edges criadas: ${edges.length} conexões`);

  console.log(`\n🎉 Seed de Workflow de Vendas concluído!`);
  console.log(`📊 Flow criado: ${salesFlow.name}`);
  console.log(`🔗 Nodes: ${nodes.length}`);
  console.log(`🔗 Edges: ${edges.length}`);
  console.log(`👤 Workspace: ${workspace.name}`);
  console.log(`👨‍💼 Usuário: ${marcoProfile.name}\n`);
}

async function main() {
  try {
    await seedSalesWorkflow();
  } catch (error) {
    console.error('❌ Erro durante o seed de Workflow de Vendas:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  main();
}

export { seedSalesWorkflow };
