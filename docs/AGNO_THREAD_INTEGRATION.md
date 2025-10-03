# Integração Agno Sessions ↔ Supersquad Threads

## 📋 Resumo da Integração

Este documento explica como as **Sessions do Agno** foram mapeadas para **Threads da aplicação Supersquad**, mantendo a compatibilidade total com o framework Agno enquanto usa a nomenclatura interna da aplicação.

## 🎯 Conceito Principal

### **Agno Sessions = Supersquad Threads**

Na aplicação Supersquad, utilizamos o termo **"Thread"** para representar o conceito de **"Session"** do framework Agno. Esta é uma decisão arquitetural que mantém a consistência com a nomenclatura existente da aplicação.

## 🔄 Mapeamento de Campos

### **Campos Renomeados:**

| Agno (Original) | Supersquad (Atual) | Descrição |
|-----------------|-------------------|-----------|
| `sessionId` | `threadId` | UUID da sessão/thread |
| `sessionName` | `threadName` | Nome da sessão/thread |
| `sessionState` | `threadState` | Estado da sessão/thread |
| `searchPreviousSessionsHistory` | `searchPreviousThreadsHistory` | Buscar histórico de sessões/threads |
| `numHistorySessions` | `numHistoryThreads` | Número de sessões/threads históricas |

## 📊 Estrutura do Banco de Dados

### **Modelo Agent (Atualizado):**

```prisma
model Agent {
  // ... campos existentes ...
  
  // Usuário e Thread (Session no Agno = Thread na aplicação)
  userId            String?           @map("user_id")
  userData          Json?             @default("{}") @map("user_data")
  threadId          String?           @map("thread_id") // UUID da thread
  threadName        String?           @map("thread_name") // Nome da thread
  threadState       Json?             @default("{}") @map("thread_state") // Estado da thread
  
  // ... outros campos Agno ...
  
  // Relacionamento com Threads
  threads           Thread[]          // Threads associadas a este agente
}
```

### **Modelo Thread (Existente):**

```prisma
model Thread {
  id                String           @id @default(uuid())
  // ... campos existentes ...
  
  // Relacionamento com Agentes
  agents            Agent[]          // Agentes associados a esta thread
}
```

## 🔗 Relacionamentos

### **Agent ↔ Thread (Many-to-Many):**

- Um **Agent** pode ter múltiplas **Threads**
- Uma **Thread** pode ter múltiplos **Agents**
- Relacionamento através de tabela de junção implícita

### **Exemplo de Uso:**

```typescript
// Criar agente com thread
const agent = await prisma.agent.create({
  data: {
    name: "Vendedor Supersquad",
    threadName: "Venda Cliente ABC",
    threadState: {
      current_prospect: "cliente_abc",
      qualification_stage: "qualified"
    },
    // ... outras configurações
  }
});

// Buscar threads de um agente
const agentWithThreads = await prisma.agent.findUnique({
  where: { id: agentId },
  include: {
    threads: true
  }
});
```

## 📝 Configuração no Template

### **Cabeçalho do Agente (Atualizado):**

```yaml
---
# Configuração de Thread (Session no Agno = Thread na aplicação)
thread_name: "Venda Supersquad"
thread_state:
  current_prospect: null
  qualification_stage: "initial"
  deal_value: 0
  follow_up_scheduled: false
  objections_handled: []

# Configuração de Memória
add_history_to_messages: true
num_history_runs: 8
search_previous_threads_history: true
num_history_threads: 5
---
```

## 🚀 Benefícios da Integração

### ✅ **Consistência Interna:**
- Usa a nomenclatura existente da aplicação
- Mantém compatibilidade com código existente
- Facilita manutenção e desenvolvimento

### ✅ **Compatibilidade Agno:**
- Funciona perfeitamente com o framework Agno
- Mapeamento transparente de conceitos
- Sem perda de funcionalidades

### ✅ **Flexibilidade:**
- Suporte a múltiplas threads por agente
- Estado persistente por thread
- Histórico de conversas organizado

## 🔧 Migrações Aplicadas

### **Arquivo:** `20250817211415_`
**Mudanças:**
- Renomeado `sessionId` → `threadId`
- Renomeado `sessionName` → `threadName`
- Renomeado `sessionState` → `threadState`
- Adicionado relacionamento `Agent ↔ Thread`
- Atualizado campos de histórico

## 📋 Exemplo Prático

### **Cenário: Vendedor Supersquad**

```typescript
// Configuração do agente vendedor
const vendedorAgent = {
  name: "Vendedor Supersquad",
  threadName: "Venda Cliente XYZ",
  threadState: {
    current_prospect: "cliente_xyz",
    qualification_stage: "discovery",
    deal_value: 35000,
    follow_up_scheduled: true,
    objections_handled: ["preco", "tempo"]
  },
  
  // Configurações de histórico
  addHistoryToMessages: true,
  numHistoryRuns: 8,
  searchPreviousThreadsHistory: true,
  numHistoryThreads: 5
};
```

### **Fluxo de Trabalho:**

1. **Criação:** Agente criado com thread específica
2. **Interação:** Conversas armazenadas na thread
3. **Histórico:** Busca em threads anteriores do mesmo agente
4. **Estado:** Persistência do estado da conversa
5. **Follow-up:** Agendamento baseado no estado da thread

## 🔗 Referências

- [Documentação Oficial do Agno](https://docs.agno.com/reference/agents/agent)
- [Schema Prisma Atualizado](./prisma/schema.prisma)
- [Template de Agente Vendedor](../prisma/seeds/agents/agent_vendedor_agencia_ia.md)
- [Atualização do Schema](./AGNO_AGENT_SCHEMA_UPDATE.md)

---

*Esta integração garante que o sistema Supersquad mantenha sua nomenclatura interna enquanto aproveita todas as funcionalidades do framework Agno de forma transparente.*
