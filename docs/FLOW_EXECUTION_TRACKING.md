# 🚀 Sistema de Tracking de Execução de Flows

## 📋 Visão Geral

O sistema de tracking de execução de flows permite monitorar e analisar a execução de workflows em tempo real, fornecendo insights detalhados sobre performance, erros e padrões de uso.

## 🏗️ Arquitetura

### **Thread como Sessão**
- **Thread** = Execução do Flow (sessão única)
- **Dialog** = Evento/Nó executado
- **Metadata** = Informações adicionais flexíveis

### **Estrutura de Dados**

```prisma
model Thread {
  // Campos existentes
  id                String   @id @default(uuid())
  sessionId         String?  @map("session_id") // Para WhatsApp
  metadata          Json?    @default("{}")
  
  // Novos campos para Flow Execution
  flowId            String?  @map("flow_id")
  type              String?  @map("type") // "flow", "chat", "webhook"
  status            String?  @map("status") // "running", "completed", "failed"
  startTime         DateTime? @map("start_time")
  endTime           DateTime? @map("end_time")
  duration          Int?     @map("duration")
  
  // Relacionamentos
  flow              Flow?    @relation(fields: [flowId], references: [id])
  dialogs           Dialog[]
}

model Dialog {
  // Campos existentes
  id          String   @id @default(uuid())
  threadId    String?  @map("thread_id")
  sessionId   String?  @map("session_id") // Usado como threadId para flows
  content     Json?    @default("{}")
  metadata    Json?    @default("{}")
  
  // Para eventos de flow
  // content: { type: 'flow_event', payload: { input, output, duration, status } }
  // metadata: { nodeId, nodeType, executionOrder, timestamp }
}
```

## 🔧 Serviços

### **FlowExecutionTracker**
Responsável por rastrear execuções em tempo real.

```typescript
// Iniciar execução
const thread = await flowExecutionTracker.startFlowExecution(flowId);

// Registrar execução de nó
await flowExecutionTracker.trackNodeExecution(threadId, {
  nodeId: 'node-1',
  nodeType: 'agent',
  input: { message: 'Hello' },
  output: { result: 'World' },
  duration: 1500,
  status: 'success'
});

// Finalizar execução
await flowExecutionTracker.completeFlowExecution(threadId, 'completed');

// Criar retry
const retryThread = await flowExecutionTracker.retryFlowExecution(flowId, originalThreadId);
```

### **FlowAnalytics**
Responsável por gerar relatórios e insights.

```typescript
// Estatísticas gerais
const stats = await flowAnalytics.getFlowStats(flowId);

// Estatísticas por nó
const nodeStats = await flowAnalytics.getNodeExecutionStats(flowId);

// Timeline de execuções
const timeline = await flowAnalytics.getExecutionTimeline(flowId, 30);

// Top nós mais executados
const topNodes = await flowAnalytics.getTopExecutedNodes(flowId, 10);
```

## 🌐 APIs

### **Execução de Flows**
```
POST /flows/:flowId/execute/start
POST /flows/:flowId/execute/retry
POST /flows/:flowId/execute/complete
POST /flows/:flowId/execute/track-node
POST /flows/:flowId/execute/:threadId/complete
```

### **Analytics**
```
GET /flows/:flowId/analytics/stats
GET /flows/:flowId/analytics/executions
GET /flows/:flowId/analytics/executions/original
GET /flows/:flowId/analytics/executions/running
GET /flows/:flowId/analytics/executions/period
GET /flows/:flowId/analytics/executions/:threadId
GET /flows/:flowId/analytics/executions/:threadId/events
GET /flows/:flowId/analytics/executions/:threadId/retries
GET /flows/:flowId/analytics/nodes/stats
GET /flows/:flowId/analytics/nodes/top-executed
GET /flows/:flowId/analytics/nodes/top-errors
GET /flows/:flowId/analytics/timeline
```

## 📊 Tipos de Relatórios

### **Estatísticas Gerais**
- Total de execuções
- Taxa de sucesso
- Duração média
- Total de retries
- Taxa de sucesso em retries

### **Estatísticas por Nó**
- Número de execuções
- Taxa de sucesso/erro
- Duração média
- Última execução

### **Timeline**
- Execuções por período
- Status de cada execução
- Duração e número de nós

### **Top Rankings**
- Nós mais executados
- Nós com mais erros
- Execuções mais longas

## 🔄 Sistema de Retry

### **Estrutura de Retry**
```typescript
// Execução original
{
  id: 'thread-1',
  metadata: {
    retryCount: 0,
    attemptNumber: 1,
    isRetry: false
  }
}

// Retry
{
  id: 'thread-2',
  metadata: {
    retryCount: 1,
    attemptNumber: 2,
    originalThreadId: 'thread-1',
    parentExecutionId: 'thread-1',
    isRetry: true
  }
}
```

### **Fluxo de Retry**
1. Execução original falha
2. Criar nova thread para retry
3. Vincular à execução original via metadata
4. Rastrear tentativas e sucessos

## 🚀 Exemplo de Uso

### **Execução Completa**
```typescript
// 1. Iniciar execução
const thread = await flowExecutionTracker.startFlowExecution(flowId);

// 2. Executar nós
for (const node of flow.nodes) {
  const startTime = Date.now();
  
  try {
    const result = await executeNode(node);
    const duration = Date.now() - startTime;
    
    await flowExecutionTracker.trackNodeExecution(thread.id, {
      nodeId: node.id,
      nodeType: node.type,
      input: node.input,
      output: result,
      duration,
      status: 'success'
    });
  } catch (error) {
    const duration = Date.now() - startTime;
    
    await flowExecutionTracker.trackNodeExecution(thread.id, {
      nodeId: node.id,
      nodeType: node.type,
      input: node.input,
      output: { error: error.message },
      duration,
      status: 'error'
    });
    
    throw error;
  }
}

// 3. Finalizar execução
await flowExecutionTracker.completeFlowExecution(thread.id, 'completed');
```

### **Sistema de Retry**
```typescript
try {
  await executeFlow(flowId);
} catch (error) {
  // Criar retry
  const retryThread = await flowExecutionTracker.retryFlowExecution(flowId, thread.id);
  
  try {
    await executeFlow(flowId, retryThread.id);
  } catch (retryError) {
    await flowExecutionTracker.completeFlowExecution(retryThread.id, 'failed');
    throw retryError;
  }
}
```

## 📈 Métricas Disponíveis

### **Performance**
- Duração total de execução
- Duração por nó
- Tempo médio de execução
- Gargalos identificados

### **Qualidade**
- Taxa de sucesso geral
- Taxa de sucesso por nó
- Taxa de sucesso em retries
- Nós com mais erros

### **Uso**
- Nós mais executados
- Padrões de execução
- Frequência de uso
- Horários de pico

## 🔍 Debugging

### **Logs Estruturados**
```typescript
// Logs coloridos e emojis para facilitar debugging
this.logger.log(`🚀 Iniciando execução do flow: ${flowId}`);
this.logger.log(`📊 Registrando execução do nó: ${nodeId}`);
this.logger.log(`✅ Execução finalizada: ${threadId}`);
```

### **Metadados Flexíveis**
```typescript
// Adicionar informações de debug
await flowExecutionTracker.updateExecutionMetadata(threadId, {
  debug: true,
  userId: 'user-123',
  environment: 'production',
  version: '1.0.0'
});
```

## 🎯 Vantagens

✅ **Simplicidade**: Thread como sessão, sem campos redundantes
✅ **Performance**: Índices otimizados para queries rápidas
✅ **Flexibilidade**: Metadata para informações adicionais
✅ **Escalabilidade**: Estrutura testada e robusta
✅ **Compatibilidade**: Não quebra funcionalidades existentes
✅ **Relatórios**: Analytics completos e detalhados

## 🚀 Próximos Passos

1. **Dashboard**: Interface visual para relatórios
2. **Alertas**: Notificações para falhas e gargalos
3. **Exportação**: Relatórios em CSV/PDF
4. **Integração**: Webhooks para sistemas externos
5. **Machine Learning**: Análise preditiva de falhas

## 📝 Script de Exemplo

Execute o exemplo completo:

```bash
npm run flow:example
```

Este script demonstra:
- Inicialização de execução
- Tracking de nós
- Sistema de retry
- Geração de relatórios
- Análise de estatísticas
