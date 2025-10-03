#!/usr/bin/env ts-node

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function updateFlowWithInputsOutputs() {
  console.log('🔄 Atualizando fluxo com configuração de inputs/outputs...');

  try {
    // Buscar o flow de vendas com nós
    const salesFlow = await prisma.flow.findFirst({
      where: {
        name: { contains: 'Fluxo de Vendas' },
        nodes: { some: {} }
      },
      include: {
        nodes: true,
        edges: true
      }
    });

    if (!salesFlow) {
      console.log('❌ Flow de vendas não encontrado');
      return;
    }

    console.log(`📋 Flow encontrado: ${salesFlow.name} (${salesFlow.id})`);
    console.log(`📍 Nodes: ${salesFlow.nodes.length}, Edges: ${salesFlow.edges.length}`);

    // Atualizar cada nó com configuração de inputs/outputs
    const updatedNodes: any[] = [];

    for (const node of salesFlow.nodes) {
      const nodeData = node.data as any;
      const innerData = nodeData.data || nodeData;
      let updatedData = { ...nodeData };

      // Determinar o tipo baseado no ID do nó
      let nodeType = '';
      if (node.id.startsWith('start_')) nodeType = 'start';
      else if (node.id.startsWith('agent_')) nodeType = 'agent';
      else if (node.id.startsWith('whatsapp_send_message_')) nodeType = 'whatsappSendMessage';
      else if (node.id.startsWith('get_raw_contact_')) nodeType = 'getRawContact';
      else if (node.id.startsWith('add_to_list_')) nodeType = 'addToList';
      else if (node.id.startsWith('add_tag_')) nodeType = 'addTag';
      else if (node.id.startsWith('end_')) nodeType = 'end';

      switch (nodeType) {
        case 'start':
          // Nó Start - não precisa de configuração especial
          console.log(`✅ Nó Start: ${node.id}`);
          break;

        case 'getRawContact':
          // Nó Get Raw Contact
          updatedData = {
            ...nodeData,
            data: {
              ...innerData,
              outputVariable: 'contact_data',
              mode: 'first',
              description: 'Busca primeiro contato disponível'
            }
          };
          console.log(`📞 Nó Get Raw Contact configurado: outputVariable = contact_data`);
          break;

        case 'agent':
          // Nó Assistente de Vendas
          updatedData = {
            ...nodeData,
            data: {
              ...innerData,
              name: 'Assistente de Vendas',
              description: 'Agente especializado em vendas e qualificação de leads',
              agentType: 'chat',
              agentConfig: {
                model: 'gpt-3.5-turbo',
                temperature: 0.7,
                maxTokens: 1000,
                systemPrompt: 'Você é um assistente de vendas especializado em qualificar leads. Use os dados do contato para gerar uma mensagem personalizada e persuasiva.',
                userPrompt: 'Gere uma mensagem personalizada para o contato: {{contact_data}}',
                context: 'Dados do contato para qualificação',
                memory: false,
                tools: [],
                responseFormat: 'text'
              },
              inputVariables: ['contact_data'],
              outputVariable: 'generated_message',
              status: 'idle'
            }
          };
          console.log(`🤖 Nó Assistente de Vendas configurado: input = contact_data, output = generated_message`);
          break;

        case 'whatsappSendMessage':
          // Nó Enviar Mensagem WhatsApp
          updatedData = {
            ...nodeData,
            data: {
              ...innerData,
              credentialId: '',
              credentialName: 'WhatsApp Credential',
              recipientSource: 'variable',
              recipientValue: '{{contact_data.phone}}',
              messageType: 'text',
              messageSource: 'agent_output',
              messageContent: '{{generated_message.text}}',
              messageVariable: '{{generated_message.text}}',
              templateId: '',
              templateParams: [],
              description: 'Envia mensagem gerada pelo agente',
              inputVariables: ['contact_data', 'generated_message'],
              outputVariable: 'message_status'
            }
          };
          console.log(`📱 Nó Enviar Mensagem WhatsApp configurado: recipient = {{contact_data.phone}}, messageSource = agent_output`);
          break;

        case 'addToList':
          // Nó Adicionar à Lista
          updatedData = {
            ...nodeData,
            data: {
              ...innerData,
              listId: 'lista_vendas',
              listName: 'Lista de Vendas',
              contactId: '{{contact_data.id}}',
              metadata: {
                message_sent: true,
                message_id: '{{message_status.message_id}}',
                sent_at: '{{message_status.timestamp}}',
                flow_execution: 'fluxo_vendas'
              },
              inputVariables: ['contact_data', 'message_status'],
              outputVariable: 'list_status'
            }
          };
          console.log(`📋 Nó Adicionar à Lista configurado: contactId = {{contact_data.id}}`);
          break;

        case 'addTag':
          // Nó Adicionar Tag
          updatedData = {
            ...nodeData,
            data: {
              ...innerData,
              tagName: 'mensagem_enviada',
              tagColor: '#10B981',
              contactId: '{{contact_data.id}}',
              metadata: {
                flow_execution: 'fluxo_vendas',
                message_generated: '{{generated_message.text}}',
                sent_at: '{{message_status.timestamp}}'
              },
              inputVariables: ['contact_data', 'generated_message', 'message_status'],
              outputVariable: 'tag_status'
            }
          };
          console.log(`🏷️ Nó Adicionar Tag configurado: tagName = mensagem_enviada`);
          break;

        case 'end':
          // Nó End - não precisa de configuração especial
          console.log(`✅ Nó End: ${node.id}`);
          break;

        default:
          console.log(`⚠️ Tipo de nó não reconhecido: ${nodeType} (ID: ${node.id})`);
          break;
      }

      // Atualizar o nó no banco
      const updatedNode = await prisma.node.update({
        where: { id: node.id },
        data: { data: updatedData }
      });

      updatedNodes.push(updatedNode);
    }

    // Atualizar o definition do flow para refletir as mudanças
    const updatedDefinition = {
      nodes: updatedNodes.map(node => ({
        id: node.id,
        type: (node.data as any).type,
        position: { x: 0, y: 0 }, // Posições serão ajustadas pelo frontend
        data: node.data
      })),
      edges: salesFlow.edges.map(edge => ({
        id: edge.id,
        source: edge.sourceId,
        target: edge.targetId,
        type: edge.type,
        animated: edge.animated,
        style: edge.style,
        markerEnd: edge.markerEnd,
        label: edge.label,
        labelStyle: edge.labelStyle,
        labelBgStyle: edge.labelBgStyle,
        labelBgPadding: edge.labelBgPadding,
        labelBgBorderRadius: edge.labelBgBorderRadius
      }))
    };

    // Atualizar o flow
    await prisma.flow.update({
      where: { id: salesFlow.id },
      data: {
        definition: updatedDefinition,
        status: 'active'
      }
    });

    console.log('\n🎉 Fluxo atualizado com sucesso!');
    console.log('\n📊 Resumo das configurações:');
    console.log('1. Get Raw Contact → outputVariable: contact_data');
    console.log('2. Assistente de Vendas → input: contact_data, output: generated_message');
    console.log('3. Enviar Mensagem WhatsApp → recipient: {{contact_data.phone}}, message: {{generated_message.text}}');
    console.log('4. Adicionar à Lista → contactId: {{contact_data.id}}');
    console.log('5. Adicionar Tag → tagName: mensagem_enviada');

    console.log('\n🔄 Fluxo de dados:');
    console.log('Start → Get Raw Contact → Assistente de Vendas → Enviar Mensagem WhatsApp → Adicionar à Lista → Adicionar Tag → End');

  } catch (error) {
    console.error('❌ Erro ao atualizar fluxo:', error);
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  updateFlowWithInputsOutputs();
}
