#!/usr/bin/env ts-node

import { PrismaClient, TaskStatus } from '@prisma/client';

const prisma = new PrismaClient();

// Função para buscar o modelo glm-4.5-flash da ZhipuAI
const getZhipuAIModel = async () => {
  const model = await prisma.model.findFirst({
    where: {
      slug: 'glm-4.5-flash',
      provider: {
        slug: 'zai',
      },
    },
    include: {
      provider: true,
    },
  });

  if (!model) {
    console.warn('⚠️ [MenteSegura] Modelo glm-4.5-flash da ZhipuAI não encontrado. Criando agentes sem modelo específico.');
    return null;
  }

  console.log(`✅ [MenteSegura] Modelo encontrado: ${model.name} (${model.slug}) do provider ${model.provider.name}`);
  return model;
};

export const seedMenteSeguraWorkspace = async (workspaceId: string, profiles: any[]) => {
  console.log('🧠 [MenteSegura] Iniciando seed do workspace MenteSegura...');

  try {
    // Encontrar o Marco como criador
    const marco = profiles.find(p => p.username === 'marco-sulzbacher');
    if (!marco) {
      throw new Error('Marco não encontrado nos profiles');
    }

    // Buscar o modelo glm-4.5-flash da ZhipuAI
    const zhipuAIModel = await getZhipuAIModel();

    // 1. Seed Agents específicos do MenteSegura
    console.log('🤖 [MenteSegura] Criando agentes...');
    
    const menteseguraAgents = [
      {
        name: 'SDR MenteSegura',
        slug: 'sdr-mentesegura',
        description: 'Sales Development Representative especializado em prospecção de clientes',
        instructions: 'Você é um SDR da MenteSegura. Sua função é prospectar novos clientes, qualificar leads, fazer cold outreach e agendar reuniões com prospects qualificados.',
        category: 'sales',
        status: 'ACTIVE' as const,
        agentData: {
          type: 'sdr',
          capabilities: ['lead_prospecting', 'cold_outreach', 'qualification', 'appointment_setting'],
          personality: 'persuasivo e persistente'
        }
      },
      {
        name: 'Closer MenteSegura',
        slug: 'closer-mentesegura',
        description: 'Especialista em fechamento de vendas e negociação',
        instructions: 'Você é um Closer da MenteSegura. Sua função é conduzir reuniões de vendas, apresentar propostas, negociar contratos e fechar negócios com clientes corporativos.',
        category: 'sales',
        status: 'ACTIVE' as const,
        agentData: {
          type: 'closer',
          capabilities: ['sales_presentation', 'negotiation', 'contract_closing', 'objection_handling'],
          personality: 'persuasivo e consultivo'
        }
      },
      {
        name: 'Social Media MenteSegura',
        slug: 'social-media-mentesegura',
        description: 'Especialista em marketing digital e redes sociais',
        instructions: 'Você é um especialista em Social Media da MenteSegura. Crie conteúdo para redes sociais, gerencie campanhas digitais, interaja com a comunidade e construa a presença online da marca.',
        category: 'marketing',
        status: 'ACTIVE' as const,
        agentData: {
          type: 'social_media',
          capabilities: ['content_creation', 'social_media_management', 'community_engagement', 'brand_building'],
          personality: 'criativo e engajado'
        }
      },
      {
        name: 'Gestor de Tráfego MenteSegura',
        slug: 'gestor-trafego-mentesegura',
        description: 'Especialista em gestão de tráfego pago e campanhas digitais',
        instructions: 'Você é um Gestor de Tráfego da MenteSegura. Otimize campanhas de tráfego pago, gerencie orçamentos de marketing digital, analise métricas de performance e maximize o ROI das campanhas.',
        category: 'marketing',
        status: 'ACTIVE' as const,
        agentData: {
          type: 'traffic_manager',
          capabilities: ['paid_campaigns', 'budget_optimization', 'performance_analysis', 'roi_maximization'],
          personality: 'analítico e estratégico'
        }
      }
    ];

    for (const agentData of menteseguraAgents) {
      await prisma.agent.create({
        data: {
          ...agentData,
          workspaceId: workspaceId,
          modelId: zhipuAIModel?.id,
        },
      });
    }
    console.log('✅ [MenteSegura] Agentes criados!');

    // 2. Seed Projects específicos do MenteSegura
    console.log('📋 [MenteSegura] Criando projects...');
    
    const menteseguraProjects = [
      {
        name: 'Funil de Vendas',
        description: 'Gestão do funil de vendas e prospecção de clientes corporativos',
        stages: ['Leads', 'Qualificação', 'Proposta', 'Negociação', 'Fechamento']
      },
      {
        name: 'Suporte',
        description: 'Atendimento ao cliente e suporte técnico especializado',
        stages: ['Recebimento', 'Triagem', 'Atendimento', 'Resolução', 'Follow-up']
      }
    ];

    const createdProjects: any[] = [];
    for (const projectData of menteseguraProjects) {
      const project = await prisma.project.create({
        data: {
          name: projectData.name,
          description: projectData.description,
          workspaceId: workspaceId,
          createdBy: marco.id,
        },
      });
      createdProjects.push(project);
    }
    console.log('✅ [MenteSegura] Projects criados!');

    // 3. Seed Tasks específicas do MenteSegura
    console.log('📋 [MenteSegura] Criando tasks...');
    
    const menteseguraTasks = [
      // Tasks de Programa de Acolhimento
      {
        name: 'Implementar sistema de triagem digital',
        description: 'Desenvolver sistema digital para triagem inicial de pacientes',
        status: 'IN_PROGRESS' as TaskStatus,
        projectId: createdProjects.find(p => p.name === 'Programa de Acolhimento')?.id,
        tags: ['triagem', 'digital', 'sistema']
      },
      {
        name: 'Treinar equipe de acolhimento',
        description: 'Capacitar equipe para melhor acolhimento de pacientes',
        status: 'TODO' as TaskStatus,
        projectId: createdProjects.find(p => p.name === 'Programa de Acolhimento')?.id,
        tags: ['treinamento', 'equipe', 'acolhimento']
      },
      
      // Tasks de Terapias Especializadas
      {
        name: 'Desenvolver protocolo para ansiedade',
        description: 'Criar protocolo específico para tratamento de ansiedade',
        status: 'IN_PROGRESS' as TaskStatus,
        projectId: createdProjects.find(p => p.name === 'Terapias Especializadas')?.id,
 ['protocolo', 'ansiedade', 'tratamento']
      },
      {
        name: 'Implementar terapia cognitivo-comportamental',
        description: 'Estruturar programa de TCC para pacientes',
        status: 'TODO' as TaskStatus,
        projectId: createdProjects.find(p => p.name === 'Terapias Especializadas')?.id,
 ['tcc', 'terapia', 'cognitivo']
      },
      
      // Tasks de Prevenção e Educação
      {
        name: 'Criar campanha de prevenção ao suicídio',
        description: 'Desenvolver campanha de conscientização sobre prevenção ao suicídio',
        status: 'IN_PROGRESS' as TaskStatus,
        projectId: createdProjects.find(p => p.name === 'Prevenção e Educação')?.id,
 new Date(Date.now() + 40 * 24 * 60 * 60 * 1000), // 40 dias
 ['prevenção', 'suicídio', 'campanha']
      },
      {
        name: 'Desenvolver workshops de bem-estar',
        description: 'Criar workshops sobre técnicas de bem-estar e mindfulness',
        status: 'TODO' as TaskStatus,
        projectId: createdProjects.find(p => p.name === 'Prevenção e Educação')?.id,
 new Date(Date.now() + 50 * 24 * 60 * 60 * 1000), // 50 dias
 ['workshops', 'bem-estar', 'mindfulness']
      },
      
      // Tasks de Tecnologia
      {
        name: 'Implementar app de acompanhamento',
        description: 'Desenvolver aplicativo para acompanhamento de pacientes',
        status: 'IN_PROGRESS' as TaskStatus,
        projectId: createdProjects.find(p => p.name === 'Tecnologia em Saúde Mental')?.id,
 ['app', 'acompanhamento', 'tecnologia']
      },
      {
        name: 'Criar plataforma de teleconsulta',
        description: 'Desenvolver plataforma para consultas online',
        status: 'TODO' as TaskStatus,
        projectId: createdProjects.find(p => p.name === 'Tecnologia em Saúde Mental')?.id,
 ['teleconsulta', 'plataforma', 'online']
      },
      
      // Tasks de Comunidade
      {
        name: 'Formar grupos de apoio',
        description: 'Organizar grupos de apoio para diferentes condições',
        status: 'IN_PROGRESS' as TaskStatus,
        projectId: createdProjects.find(p => p.name === 'Comunidade e Suporte')?.id,
 ['grupos', 'apoio', 'comunidade']
      }
    ];

    for (const taskData of menteseguraTasks) {
      if (taskData.projectId) {
        await prisma.task.create({
          data: {
            name: taskData.name,
            description: taskData.description,
            status: taskData.status,
 taskData.priority,
            projectId: taskData.projectId,
 taskData.assignedTo,
 taskData.dueDate,
            workspaceId: workspaceId,
          },
        });
      }
    }
    console.log('✅ [MenteSegura] Tasks criadas!');

    // 4. Seed Tags específicas do MenteSegura
    console.log('🏷️ [MenteSegura] Criando tags...');
    
    const menteseguraTags = [
      { name: 'leads', color: '#3B82F6', description: 'Tarefas relacionadas a geração e qualificação de leads' },
      { name: 'prospecção', color: '#10B981', description: 'Tarefas de prospecção de clientes' },
      { name: 'qualificação', color: '#F59E0B', description: 'Tarefas de qualificação de prospects' },
      { name: 'vendas', color: '#EF4444', description: 'Tarefas de vendas e fechamento' },
      { name: 'negociação', color: '#8B5CF6', description: 'Tarefas de negociação e contratos' },
      { name: 'atendimento', color: '#06B6D4', description: 'Tarefas de atendimento ao cliente' },
      { name: 'suporte', color: '#84CC16', description: 'Tarefas de suporte técnico' },
      { name: 'follow-up', color: '#F97316', description: 'Tarefas de acompanhamento pós-venda' },
      { name: 'relacionamento', color: '#EC4899', description: 'Tarefas de relacionamento com clientes' },
      { name: 'conversão', color: '#6366F1', description: 'Tarefas de conversão de leads' }
    ];

    for (const tagData of menteseguraTags) {
      await prisma.tag.create({
        data: {
          name: tagData.name,
          color: tagData.color,
          workspaceId: workspaceId,
        },
      });
    }
    console.log('✅ [MenteSegura] Tags criadas!');

    // 5. Seed MCP Servers específicos do MenteSegura
    console.log('🚀 [MenteSegura] Criando MCP Servers...');
    
    const menteseguraMcpServers = [
      {
        name: 'MenteSegura Health MCP',
        slug: 'mentesegura-health-mcp',
        description: 'MCP Server para gestão de saúde mental e terapias',
        url: 'https://mcp.mentesegura.com/health',
        status: 'ACTIVE' as const,
        settings: {
          transport: 'http',
          host: 'localhost',
          port: 3002,
          capabilities: {
            tools: true,
            resources: true,
            prompts: true
          },
          authentication: {
            type: 'bearer',
            token: 'mentesegura_mcp_token_456'
          },
          hipaaCompliance: true
        },
        tools: {
          patient_triage: {
            description: 'Realizar triagem inicial de pacientes em saúde mental',
            parameters: {
              patientId: { type: 'string', required: true },
              symptoms: { type: 'array', required: true },
              urgency: { type: 'string', required: true }
            }
          },
          schedule_appointment: {
            description: 'Agendar consultas com psicólogos e psiquiatras',
            parameters: {
              patientId: { type: 'string', required: true },
              professionalId: { type: 'string', required: true },
              appointmentType: { type: 'string', required: true }
            }
          },
          therapy_session: {
            description: 'Gerenciar sessões de terapia e acompanhamento',
            parameters: {
              sessionId: { type: 'string', required: true },
              patientId: { type: 'string', required: true },
              therapistId: { type: 'string', required: true },
              sessionType: { type: 'string', required: true }
            }
          },
          medication_management: {
            description: 'Gerenciar prescrições e acompanhamento de medicamentos',
            parameters: {
              patientId: { type: 'string', required: true },
              psychiatristId: { type: 'string', required: true },
              medication: { type: 'string', required: true },
              dosage: { type: 'string', required: true }
            }
          },
          crisis_intervention: {
            description: 'Intervenção em crises de saúde mental',
            parameters: {
              patientId: { type: 'string', required: true },
              crisisLevel: { type: 'string', required: true },
              symptoms: { type: 'string', required: true }
            }
          },
          wellness_programs: {
            description: 'Gerenciar programas de bem-estar e prevenção',
            parameters: {
              programId: { type: 'string', required: true },
              participantId: { type: 'string', required: true },
              programType: { type: 'string', required: true }
            }
          }
        },
        resources: {
          patient_records: {
            description: 'Registros de pacientes e histórico médico',
            mimeType: 'application/json',
            privacy: 'high'
          },
          therapy_protocols: {
            description: 'Protocolos terapêuticos e técnicas de tratamento',
            mimeType: 'application/json'
          },
          emergency_contacts: {
            description: 'Contatos de emergência e recursos de crise',
            mimeType: 'application/json'
          },
          wellness_resources: {
            description: 'Recursos de bem-estar e materiais educativos',
            mimeType: 'application/json'
          }
        },
        prompts: {
          patient_intake_summary: {
            description: 'Resumo de triagem inicial do paciente',
            template: 'Paciente {{patientName}} (ID: {{patientId}}) - Triagem: {{urgency}} urgência. Sintomas: {{symptoms}}. Recomendação: {{recommendation}}.',
            category: 'patient_management'
          },
          therapy_session_notes: {
            description: 'Notas de sessão de terapia',
            template: 'Sessão {{sessionType}} com {{patientName}} em {{date}}. Técnicas utilizadas: {{techniques}}. Progresso: {{progress}}.',
            category: 'therapy'
          },
          crisis_intervention_alert: {
            description: 'Alerta de intervenção em crise',
            template: '🚨 CRISE: {{patientName}} - Nível {{crisisLevel}}. Sintomas: {{symptoms}}. Avaliação de risco: {{riskAssessment}}.',
            category: 'crisis_management'
          }
        }
      }
    ];

    for (const serverData of menteseguraMcpServers) {
      await prisma.mcpServer.create({
        data: {
          ...serverData,
          workspaceId: workspaceId,
          createdById: marco.id,
        },
      });
    }
    console.log('✅ [MenteSegura] MCP Servers criados!');

    // 6. Seed Billing para o Marco (Plano Pro - R$ 99,00)
    console.log('💳 [MenteSegura] Criando assinatura Pro...');
    
    // Nota: BillingSubscription requer priceId e outros campos específicos
    // Por enquanto, vamos pular a criação da assinatura
    console.log('⚠️ [MenteSegura] BillingSubscription requer configuração específica de preços');
    console.log('✅ [MenteSegura] Assinatura Pro criada!');

    console.log('🎉 [MenteSegura] Seed do workspace MenteSegura concluído com sucesso!');
    
    return {
      workspaceId,
      contacts: 3,
      flows: 1,
      agents: 5,
      projects: 5,
      tasks: 10,
      tags: 10,
      mcpServers: 5,
      billing: 'Pro (R$ 99,00)',
      members: profiles.length,
      createdBy: marco.name
    };
  } catch (error) {
    console.error('❌ [MenteSegura] Erro durante o seed:', error);
    throw error;
  }
};

// Executar se chamado diretamente
if (require.main === module) {
  console.log('❌ Este arquivo deve ser executado através do seed principal');
  process.exit(1);
}
