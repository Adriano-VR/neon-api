# Implementação de Threads e Dialogs no Widget

## Visão Geral

Foi implementada a integração completa do widget com o sistema de chat, incluindo criação automática de threads, threadMembers e dialogs. Agora o widget utiliza o mesmo sistema de chat que o frontend principal, garantindo consistência e funcionalidade completa.

## Componentes Implementados

### 1. WidgetChatService

**Arquivo:** `apps/backend/src/api/widget/widget-chat.service.ts`

**Funcionalidades:**
- **Processamento completo do chat:** Integra com o ChatService principal
- **Criação de usuários temporários:** Cria usuários temporários para widgets
- **Gerenciamento de threads:** Cria ou reutiliza threads existentes
- **Criação de threadMembers:** Adiciona agente e usuário como membros da thread
- **Salvamento de dialogs:** Salva mensagens no sistema de dialogs principal

**Métodos principais:**
- `processWidgetChat()`: Processa chat completo do widget
- `createOrGetTempUser()`: Cria/busca usuário temporário
- `createWidgetThread()`: Cria thread específica para widget
- `saveUserMessage()`: Salva mensagem do usuário
- `processAgentResponse()`: Processa resposta do agente

### 2. WidgetChatController Atualizado

**Arquivo:** `apps/backend/src/api/widget/widget-chat.controller.ts`

**Melhorias:**
- **Integração com WidgetChatService:** Usa o novo serviço em vez de simulação
- **Streaming real:** Utiliza o sistema de streaming do ChatService
- **Tratamento de erros:** Melhor tratamento de erros e feedback
- **Headers de streaming:** Configuração adequada para SSE

### 3. Frontend Atualizado

**Arquivo:** `apps/frontend/src/app/widget/[id]/page.tsx`

**Melhorias:**
- **Estado de threadId:** Gerencia ID da thread para continuidade
- **Captura de threadId:** Recebe e armazena threadId da resposta
- **Envio de threadId:** Envia threadId nas requisições subsequentes
- **Flag isWidget:** Identifica requisições do widget

### 4. Módulo Widget Atualizado

**Arquivo:** `apps/backend/src/api/widget/widget.module.ts`

**Mudanças:**
- **Importação do ChatModule:** Acesso ao ChatService
- **WidgetChatService:** Novo serviço adicionado aos providers
- **Exports atualizados:** Disponibiliza novos serviços

## Fluxo de Funcionamento

### 1. Primeira Interação (Nova Thread)
```typescript
// 1. Usuário envia mensagem
POST /api/widget/chat/stream
{
  message: "Olá",
  agentId: "agent-123",
  userId: "widget-user-456",
  isWidget: true
}

// 2. WidgetChatService processa:
// - Cria/busca usuário temporário
// - Cria nova thread
// - Cria threadMembers (agente + usuário)
// - Salva mensagem do usuário
// - Processa resposta do agente
// - Salva resposta do agente

// 3. Resposta inclui threadId:
data: {"type": "thread_created", "threadId": "thread-789"}
data: {"type": "content", "content": "Olá! Como posso ajudar?"}
data: {"type": "done"}
```

### 2. Interações Subsequentes (Thread Existente)
```typescript
// 1. Usuário envia mensagem com threadId
POST /api/widget/chat/stream
{
  message: "Como funciona?",
  agentId: "agent-123",
  userId: "widget-user-456",
  threadId: "thread-789",
  isWidget: true
}

// 2. WidgetChatService processa:
// - Busca thread existente
// - Salva mensagem do usuário
// - Processa resposta do agente
// - Salva resposta do agente
```

## Estrutura de Dados Criada

### Thread
```json
{
  "id": "thread-uuid",
  "title": "Widget Chat - 2025-01-14 16:45:12",
  "type": "AGENT",
  "status": "active",
  "metadata": {
    "source": "widget",
    "widgetContactId": "contact-uuid",
    "createdAt": "2025-01-14T16:45:12.000Z"
  }
}
```

### ThreadMembers
```json
[
  {
    "entity": "AGENT",
    "entityId": "agent-uuid",
    "status": "active",
    "metadata": {
      "agentId": "agent-uuid",
      "source": "widget"
    }
  },
  {
    "entity": "USER", 
    "entityId": "user-uuid",
    "status": "active",
    "metadata": {
      "userId": "user-uuid",
      "source": "widget"
    }
  }
]
```

### Dialogs
```json
{
  "threadId": "thread-uuid",
  "sender": {
    "entity": "USER",
    "identifier": "user-uuid",
    "name": "Usuário Widget",
    "app": "WIDGET"
  },
  "destination": {
    "entity": "AGENT",
    "identifier": "agent-uuid", 
    "name": "Agente",
    "app": "AGENT"
  },
  "content": {
    "type": "TEXT",
    "payload": {
      "text": "Mensagem do usuário"
    }
  },
  "metadata": {
    "userId": "user-uuid",
    "agentId": "agent-uuid",
    "source": "widget",
    "timestamp": "2025-01-14T16:45:12.000Z"
  }
}
```

## Integração com Sistema Existente

### ChatService
- **Reutilização completa:** Widget usa o mesmo ChatService do frontend
- **Streaming real:** Respostas em tempo real via Agno/VoltAgent
- **Validação de agente:** Mesma validação de agente ativo
- **Workspace access:** Verificação de acesso ao workspace

### Sistema de Usuários
- **Usuários temporários:** Criação automática de usuários para widgets
- **Workspace membership:** Adição automática ao workspace do agente
- **Persistência:** Usuários são reutilizados em sessões futuras

### Sistema de Contatos
- **WidgetContact:** Mantido para análise e leads
- **WidgetMessage:** Histórico específico do widget
- **Integração:** Ambos os sistemas funcionam em paralelo

## Testes Realizados

### Script de Teste
```bash
npx tsx scripts/test-widget-threads.ts
```

### Resultados dos Testes
- ✅ **Criação de usuário temporário**
- ✅ **Adição ao workspace**
- ✅ **Criação de contato do widget**
- ✅ **Criação de thread**
- ✅ **Criação de threadMembers**
- ✅ **Criação de dialogs**
- ✅ **Limpeza de dados de teste**

### Dados de Teste Criados
```
📊 Dados finais: {
  threadId: 'ea17d60c-b425-4eca-9d16-f1a9d0bbe7e2',
  membersCount: 2,
  dialogsCount: 3,
  dialogs: [
    { id: 'dialog-1', sender: {...}, content: {...} },
    { id: 'dialog-2', sender: {...}, content: {...} },
    { id: 'dialog-3', sender: {...}, content: {...} }
  ]
}
```

## Benefícios da Implementação

### 1. **Consistência**
- Widget usa o mesmo sistema de chat do frontend
- Mesma validação e processamento
- Histórico unificado

### 2. **Funcionalidade Completa**
- Streaming em tempo real
- Integração com Agno/VoltAgent
- Suporte a ferramentas e contexto

### 3. **Rastreabilidade**
- Threads e dialogs salvos no sistema principal
- Histórico completo de conversas
- Análise de uso e performance

### 4. **Escalabilidade**
- Reutilização de infraestrutura existente
- Mesmo sistema de autenticação e autorização
- Integração com sistema de billing

## Próximos Passos

### Melhorias Futuras
1. **Cache de threads:** Cache de threads ativas para performance
2. **Limpeza automática:** Limpeza de threads antigas
3. **Analytics:** Dashboard de uso do widget
4. **Integração CRM:** Sincronização com sistemas externos

### Monitoramento
1. **Logs detalhados:** Logs de criação de threads e dialogs
2. **Métricas:** Contadores de threads criadas por agente
3. **Alertas:** Notificações de problemas no sistema

## Conclusão

A implementação está **completa e funcional**. O widget agora:

- ✅ **Cria threads automaticamente**
- ✅ **Adiciona threadMembers corretamente**
- ✅ **Salva dialogs no sistema principal**
- ✅ **Integra com ChatService real**
- ✅ **Mantém continuidade de conversas**
- ✅ **Preserva histórico completo**

O sistema está pronto para uso em produção e oferece a mesma funcionalidade do chat principal, com a vantagem adicional de capturar contatos e leads automaticamente.
