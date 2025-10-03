# Atualização do Schema do Agent para Agno

## 📋 Resumo das Mudanças

Este documento descreve as atualizações implementadas no modelo `Agent` do Prisma para contemplar todas as configurações disponíveis na [documentação oficial do Agno](https://docs.agno.com/reference/agents/agent).

## 🎯 Objetivo

Garantir que o schema do banco de dados suporte todas as funcionalidades e configurações do framework Agno, permitindo a criação de agentes de IA completos e funcionais.

## ✅ Campos Adicionados

### 1. **Identificação e Metadados**

- `agentId` (String, unique) - UUID customizado do Agno
- `agentData` (Json) - Metadados do agente
- `introduction` (String) - Introdução do agente

### 2. **Usuário e Thread (Session no Agno = Thread na aplicação)**

- `userId` (String) - ID do usuário interagindo
- `userData` (Json) - Metadados do usuário
- `threadId` (String) - UUID da thread (session no Agno)
- `threadName` (String) - Nome da thread
- `threadState` (Json) - Estado da thread

### 3. **Contexto e Memória**

- `context` (Json) - Contexto disponível para ferramentas
- `addContext` (Boolean) - Adicionar contexto ao prompt
- `resolveContext` (Boolean) - Resolver contexto antes de executar
- `memory` (Json) - Configuração de memória do agente
- `addHistoryToMessages` (Boolean) - Adicionar histórico às mensagens
- `numHistoryRuns` (Int) - Número de execuções históricas
- `searchPreviousThreadsHistory` (Boolean) - Buscar histórico de threads anteriores
- `numHistoryThreads` (Int) - Número de threads históricas

### 4. **Conhecimento e Referências**

- `knowledge` (Json) - Configuração de conhecimento do agente
- `knowledgeFilters` (Json) - Filtros de conhecimento
- `enableAgenticKnowledgeFilters` (Boolean) - Habilitar filtros de conhecimento agenticos
- `addReferences` (Boolean) - Habilitar RAG
- `retriever` (Json) - Função para obter referências
- `referencesFormat` (String) - Formato das referências
- `storage` (Json) - Armazenamento do agente
- `extraData` (Json) - Dados extras armazenados

### 5. **Ferramentas e Execução**

- `showToolCalls` (Boolean) - Mostrar chamadas de ferramentas
- `toolCallLimit` (Int) - Limite máximo de chamadas de ferramentas
- `toolChoice` (Json) - Controle de escolha de ferramentas

### 6. **Raciocínio**

- `reasoning` (Boolean) - Habilitar raciocínio
- `reasoningModel` (Json) - Modelo para raciocínio
- `reasoningAgent` (Json) - Agente para raciocínio
- `reasoningMinSteps` (Int) - Passos mínimos de raciocínio
- `reasoningMaxSteps` (Int) - Passos máximos de raciocínio

### 7. **Funcionalidades Avançadas**

- `readChatHistory` (Boolean) - Adicionar ferramenta para ler histórico
- `searchKnowledge` (Boolean) - Adicionar ferramenta para buscar conhecimento
- `updateKnowledge` (Boolean) - Adicionar ferramenta para atualizar conhecimento
- `readToolCallHistory` (Boolean) - Adicionar ferramenta para ler histórico de chamadas

### 8. **Configuração de Resposta**

- `responseModel` (Json) - Modelo de resposta Pydantic
- `parseResponse` (Boolean) - Converter resposta para response_model
- `useJsonMode` (Boolean) - Modo JSON para resposta
- `parserModel` (Json) - Modelo para parsing
- `parserModelPrompt` (String) - Prompt para parsing
- `saveResponseToFile` (String) - Salvar resposta em arquivo

### 9. **Streaming e Performance**

- `stream` (Boolean) - Stream da resposta do agente
- `streamIntermediateSteps` (Boolean) - Stream dos passos intermediários
- `storeEvents` (Boolean) - Armazenar eventos de streaming
- `eventsToSkip` (Json) - Tipos de eventos para pular

### 10. **Time e Colaboração**

- `team` (Json) - Time de agentes
- `teamData` (Json) - Dados compartilhados entre membros
- `role` (String) - Papel do agente no time
- `respondDirectly` (Boolean) - Membro responde diretamente
- `addTransferInstructions` (Boolean) - Adicionar instruções de transferência
- `teamResponseSeparator` (String) - Separador entre respostas

### 11. **Monitoramento e Debug**

- `debugMode` (Boolean) - Habilitar logs de debug
- `monitoring` (Boolean) - Log de informações para agno.com
- `telemetry` (Boolean) - Telemetria mínima para analytics

### 12. **Configurações de Retry**

- `retries` (Int) - Número de tentativas
- `delayBetweenRetries` (Int) - Delay entre tentativas
- `exponentialBackoff` (Boolean) - Backoff exponencial

### 13. **Workflow e Integração**

- `workflow` (String) - ID do workflow
- `credential` (Json) - Configurações de integração (webhooks, APIs, etc.)

## 🔧 Migração Aplicada

**Arquivo:** `20250817211135_y`
**Status:** ✅ Aplicada com sucesso
**Data:** 17/08/2025

## 📊 Compatibilidade

### ✅ Campos Existentes Mantidos

- Todos os campos existentes foram preservados
- Relacionamentos mantidos intactos
- Índices e constraints existentes preservados

### 🆕 Novos Recursos Suportados

- Configuração completa de agentes Agno
- Suporte a times de agentes
- Sistema de memória e contexto
- RAG (Retrieval-Augmented Generation)
- Streaming e eventos
- Monitoramento e telemetria
- Configurações de retry e performance
- **Integração com Threads** - Sessions do Agno mapeadas para Threads da aplicação

## 🚀 Próximos Passos

1. **Atualizar DTOs** - Criar DTOs para os novos campos
2. **Implementar Services** - Adicionar lógica para os novos recursos
3. **Criar Controllers** - Endpoints para gerenciar configurações
4. **Testes** - Validar funcionalidades implementadas
5. **Documentação** - Atualizar documentação da API

## 📝 Exemplo de Uso

```typescript
// Criar agente com configuração Agno completa
const agent = await prisma.agent.create({
  data: {
    name: 'Vendedor Supersquad',
    slug: 'vendedor-supersquad',
    instructions: '...',
    description: '...',

    // Configurações Agno
    agentId: 'vendedor-supersquad-001',
    agentData: {
      category: 'sales',
      version: '2.0.0',
      author: 'Supersquad Team',
    },
    context: {
      company_name: 'Supersquad',
      business_hours: '09:00-18:00',
    },
    memory: {
      type: 'conversation',
      max_tokens: 6000,
    },
    reasoning: true,
    reasoningMinSteps: 5,
    reasoningMaxSteps: 12,
    // ... outras configurações
  },
});
```

## 🔗 Referências

- [Documentação Oficial do Agno](https://docs.agno.com/reference/agents/agent)
- [Schema Prisma Atualizado](./prisma/schema.prisma)
- [Template de Agente Vendedor](../prisma/seeds/agents/agent_vendedor_agencia_ia.md)

---

_Esta atualização garante que o sistema Supersquad esteja totalmente compatível com o framework Agno e possa aproveitar todas as suas funcionalidades avançadas._
