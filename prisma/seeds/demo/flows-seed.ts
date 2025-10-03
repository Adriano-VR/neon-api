import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seedFlows() {
  console.log('🌱 Iniciando seed de flows...');

  try {
    // Buscar um workspace válido ou criar um
    let workspace = await prisma.workspace.findFirst();
    if (!workspace) {
      console.log('📦 Criando workspace para os flows...');
      workspace = await prisma.workspace.create({
        data: {
          name: 'Workspace de Teste',
          slug: 'workspace-teste',
          createdById: 'seed-user-id'
        }
      });
      console.log('✅ Workspace criado:', workspace.id);
    }

    console.log('🔧 Usando workspace:', workspace.id);

    // Flow 1: Workflow de Qualificação de Leads
    const leadQualificationFlow = await prisma.flow.create({
      data: {
        name: 'Qualificação de Leads',
        description: 'Workflow automatizado para qualificar leads via WhatsApp',
        status: 'active',
        workspaceId: workspace.id,
        definition: {
          description: 'Workflow para qualificar leads automaticamente',
          steps: {
            step_1: {
              id: 'step_1',
              type: 'action',
              name: 'Enviar Mensagem de Boas-vindas',
              description: 'Envia mensagem inicial para o lead',
              config: {
                actionType: 'send_message',
                message: 'Olá! Obrigado pelo interesse. Vou fazer algumas perguntas rápidas para entender melhor suas necessidades.'
              }
            },
            step_2: {
              id: 'step_2',
              type: 'action',
              name: 'Perguntar sobre Orçamento',
              description: 'Pergunta sobre o orçamento disponível',
              config: {
                actionType: 'send_message',
                message: 'Qual é o orçamento que você tem disponível para este projeto?'
              }
            },
            step_3: {
              id: 'step_3',
              type: 'condition',
              name: 'Verificar Orçamento',
              description: 'Verifica se o orçamento é adequado',
              condition: {
                field: 'budget',
                operator: 'greater_than',
                value: 5000
              }
            },
            step_4: {
              id: 'step_4',
              type: 'action',
              name: 'Agendar Reunião',
              description: 'Agenda reunião para leads qualificados',
              config: {
                actionType: 'send_message',
                message: 'Perfeito! Vou agendar uma reunião com nosso especialista. Qual horário prefere?'
              }
            },
            step_5: {
              id: 'step_5',
              type: 'action',
              name: 'Enviar para Lista de Follow-up',
              description: 'Adiciona lead à lista de follow-up',
              config: {
                actionType: 'save_data',
                collection: 'follow_up_leads',
                data: {
                  status: 'pending',
                  priority: 'medium'
                }
              }
            }
          }
        }
      }
    });

    console.log('✅ Flow de Qualificação de Leads criado:', leadQualificationFlow.id);

    // Flow 2: Workflow de Atendimento ao Cliente
    const customerServiceFlow = await prisma.flow.create({
      data: {
        name: 'Atendimento ao Cliente',
        description: 'Sistema de atendimento automatizado com escalação',
        status: 'active',
        workspaceId: workspace.id,
        definition: {
          description: 'Workflow de atendimento com escalação inteligente',
          steps: {
            step_1: {
              id: 'step_1',
              type: 'action',
              name: 'Receber Mensagem',
              description: 'Recebe e analisa a mensagem do cliente',
              config: {
                actionType: 'execute_code',
                code: 'analyzeCustomerMessage(message)'
              }
            },
            step_2: {
              id: 'step_2',
              type: 'router',
              name: 'Roteamento por Tipo',
              description: 'Roteia baseado no tipo de solicitação',
              config: {
                routes: {
                  'technical': 'step_3',
                  'billing': 'step_4',
                  'general': 'step_5'
                }
              }
            },
            step_3: {
              id: 'step_3',
              type: 'action',
              name: 'Atendimento Técnico',
              description: 'Processa solicitações técnicas',
              config: {
                actionType: 'send_message',
                message: 'Entendi sua solicitação técnica. Vou transferir para nosso time especializado.'
              }
            },
            step_4: {
              id: 'step_4',
              type: 'action',
              name: 'Atendimento Financeiro',
              description: 'Processa solicitações financeiras',
              config: {
                actionType: 'send_message',
                message: 'Vou verificar sua situação financeira e retorno em breve.'
              }
            },
            step_5: {
              id: 'step_5',
              type: 'action',
              name: 'Atendimento Geral',
              description: 'Processa solicitações gerais',
              config: {
                actionType: 'send_message',
                message: 'Obrigado pelo contato! Como posso ajudá-lo hoje?'
              }
            }
          }
        }
      }
    });

    console.log('✅ Flow de Atendimento ao Cliente criado:', customerServiceFlow.id);

    // Flow 3: Workflow de Vendas
    const salesFlow = await prisma.flow.create({
      data: {
        name: 'Processo de Vendas',
        description: 'Workflow completo de vendas com follow-up',
        status: 'active',
        workspaceId: workspace.id,
        definition: {
          description: 'Workflow de vendas com múltiplas etapas',
          steps: {
            step_1: {
              id: 'step_1',
              type: 'action',
              name: 'Identificar Lead',
              description: 'Identifica e classifica o lead',
              config: {
                actionType: 'execute_code',
                code: 'identifyLead(source, behavior)'
              }
            },
            step_2: {
              id: 'step_2',
              type: 'parallel',
              name: 'Processamento Paralelo',
              description: 'Executa ações em paralelo',
              parallel: ['step_3', 'step_4']
            },
            step_3: {
              id: 'step_3',
              type: 'action',
              name: 'Enviar Material',
              description: 'Envia material de vendas',
              config: {
                actionType: 'send_message',
                message: 'Aqui está nosso material de apresentação: [link]'
              }
            },
            step_4: {
              id: 'step_4',
              type: 'action',
              name: 'Agendar Follow-up',
              description: 'Agenda follow-up automático',
              config: {
                actionType: 'execute_code',
                code: 'scheduleFollowUp(leadId, 3)'
              }
            },
            step_5: {
              id: 'step_5',
              type: 'loop',
              name: 'Follow-up Loop',
              description: 'Loop de follow-up até resposta',
              loop: {
                collection: 'follow_up_schedule',
                maxIterations: 5
              }
            },
            step_6: {
              id: 'step_6',
              type: 'condition',
              name: 'Verificar Interesse',
              description: 'Verifica se o lead demonstrou interesse',
              condition: {
                field: 'interest_level',
                operator: 'greater_than',
                value: 7
              }
            },
            step_7: {
              id: 'step_7',
              type: 'action',
              name: 'Fechar Venda',
              description: 'Tenta fechar a venda',
              config: {
                actionType: 'send_message',
                message: 'Perfeito! Vamos fechar essa parceria? Aqui está nossa proposta: [proposta]'
              }
            }
          }
        }
      }
    });

    console.log('✅ Flow de Vendas criado:', salesFlow.id);

    // Flow 4: Workflow de Onboarding
    const onboardingFlow = await prisma.flow.create({
      data: {
        name: 'Onboarding de Clientes',
        description: 'Processo de onboarding automatizado',
        status: 'pending',
        workspaceId: workspace.id,
        definition: {
          description: 'Workflow de onboarding com etapas personalizadas',
          steps: {
            step_1: {
              id: 'step_1',
              type: 'action',
              name: 'Boas-vindas',
              description: 'Mensagem de boas-vindas personalizada',
              config: {
                actionType: 'send_message',
                message: 'Bem-vindo! Estamos muito felizes em tê-lo conosco. Vou guiá-lo pelos próximos passos.'
              }
            },
            step_2: {
              id: 'step_2',
              type: 'action',
              name: 'Configuração Inicial',
              description: 'Ajuda na configuração inicial',
              config: {
                actionType: 'send_message',
                message: 'Vamos começar com a configuração inicial. Você já tem uma conta criada?'
              }
            },
            step_3: {
              id: 'step_3',
              type: 'condition',
              name: 'Verificar Conta',
              description: 'Verifica se a conta foi criada',
              condition: {
                field: 'account_created',
                operator: 'equals',
                value: true
              }
            },
            step_4: {
              id: 'step_4',
              type: 'action',
              name: 'Tutorial Interativo',
              description: 'Inicia tutorial interativo',
              config: {
                actionType: 'execute_code',
                code: 'startInteractiveTutorial(userId)'
              }
            },
            step_5: {
              id: 'step_5',
              type: 'action',
              name: 'Configurar Preferências',
              description: 'Ajuda a configurar preferências',
              config: {
                actionType: 'send_message',
                message: 'Agora vamos configurar suas preferências. Que tipo de notificações você gostaria de receber?'
              }
            },
            step_6: {
              id: 'step_6',
              type: 'action',
              name: 'Primeira Tarefa',
              description: 'Sugere primeira tarefa',
              config: {
                actionType: 'send_message',
                message: 'Excelente! Sua primeira tarefa é criar seu primeiro projeto. Posso ajudá-lo com isso?'
              }
            }
          }
        }
      }
    });

    console.log('✅ Flow de Onboarding criado:', onboardingFlow.id);

    // Flow 5: Workflow de Suporte Técnico
    const technicalSupportFlow = await prisma.flow.create({
      data: {
        name: 'Suporte Técnico',
        description: 'Sistema de suporte técnico com triagem',
        status: 'active',
        workspaceId: workspace.id,
        definition: {
          description: 'Workflow de suporte técnico com triagem automática',
          steps: {
            step_1: {
              id: 'step_1',
              type: 'action',
              name: 'Receber Ticket',
              description: 'Recebe e analisa o ticket de suporte',
              config: {
                actionType: 'execute_code',
                code: 'analyzeSupportTicket(ticket)'
              }
            },
            step_2: {
              id: 'step_2',
              type: 'router',
              name: 'Triagem por Urgência',
              description: 'Roteia baseado na urgência',
              config: {
                routes: {
                  'critical': 'step_3',
                  'high': 'step_4',
                  'medium': 'step_5',
                  'low': 'step_6'
                }
              }
            },
            step_3: {
              id: 'step_3',
              type: 'action',
              name: 'Atendimento Crítico',
              description: 'Atendimento imediato para casos críticos',
              config: {
                actionType: 'send_message',
                message: 'Caso crítico identificado. Nossa equipe está sendo notificada imediatamente.'
              }
            },
            step_4: {
              id: 'step_4',
              type: 'action',
              name: 'Atendimento Prioritário',
              description: 'Atendimento prioritário',
              config: {
                actionType: 'send_message',
                message: 'Seu caso foi marcado como prioritário. Retornaremos em até 2 horas.'
              }
            },
            step_5: {
              id: 'step_5',
              type: 'action',
              name: 'Atendimento Padrão',
              description: 'Atendimento padrão',
              config: {
                actionType: 'send_message',
                message: 'Recebemos sua solicitação. Retornaremos em até 24 horas.'
              }
            },
            step_6: {
              id: 'step_6',
              type: 'action',
              name: 'Base de Conhecimento',
              description: 'Sugere artigos da base de conhecimento',
              config: {
                actionType: 'send_message',
                message: 'Enquanto isso, você pode consultar nossa base de conhecimento: [link]'
              }
            }
          }
        }
      }
    });

    console.log('✅ Flow de Suporte Técnico criado:', technicalSupportFlow.id);

    console.log('🎉 Seed de flows concluído com sucesso!');
    console.log('📊 Resumo:');
    console.log(`   - ${5} flows criados`);
    console.log(`   - Workspace: ${workspace.id}`);
    console.log('   - Status: 4 ativos, 1 rascunho');

  } catch (error) {
    console.error('❌ Erro no seed de flows:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Executar o seed
seedFlows();
