# Sistema de Medição de Consumo de Tokens

Este documento descreve o sistema completo de medição e controle de consumo de tokens implementado no chatCenter.

## 📋 Visão Geral

O sistema permite:
- ✅ Calcular tokens de entrada e saída para cada requisição
- ✅ Somar tokens por usuário/cliente dentro de períodos específicos
- ✅ Registrar cada uso em tabelas de banco de dados
- ✅ Verificar limites antes de processar mensagens
- ✅ Disponibilizar relatórios de consumo detalhados

## 🗄️ Estrutura de Dados

### TokenUsage
Registra cada uso individual de tokens:
```typescript
{
  id: string
  workspaceId: string
  userId: string
  agentId: string
  threadId?: string
  dialogId?: string
  inputTokens: number      // Tokens do prompt do usuário
  outputTokens: number     // Tokens da resposta do agente
  totalTokens: number      // Input + output
  estimatedCost: number    // Custo estimado baseado no modelo
  model?: string           // Modelo usado (gpt-4, claude-3, etc.)
  provider?: string        // Provedor (openai, anthropic, etc.)
  metadata: Json           // Dados adicionais
  createdAt: DateTime
  usageDate: DateTime      // Data para agregações
}
```

### PlanLimits
Define limites por plano/produto:
```typescript
{
  id: string
  productId: string
  monthlyTokenLimit?: number      // Limite mensal de tokens
  dailyTokenLimit?: number        // Limite diário de tokens
  maxTokensPerRequest?: number    // Limite por requisição
  maxUsersPerWorkspace?: number   // Limite de usuários
  requestsPerMinute?: number      // Rate limiting
  requestsPerHour?: number        // Rate limiting
  allowedModels: string[]         // Modelos permitidos
  allowedProviders: string[]      // Provedores permitidos
  features: Json                  // Features do plano
}
```

### TokenUsageAggregation
Cache de uso agregado para performance:
```typescript
{
  id: string
  workspaceId: string
  userId?: string          // null = agregação por workspace
  agentId?: string         // null = agregação geral
  period: 'daily' | 'monthly'
  periodStart: DateTime
  periodEnd: DateTime
  totalTokens: number
  totalInputTokens: number
  totalOutputTokens: number
  totalCost: number
  requestCount: number
}
```

### UsageLimitAlert
Alertas quando limites são atingidos:
```typescript
{
  id: string
  workspaceId: string
  userId?: string
  limitType: string        // 'monthly_tokens', 'daily_tokens', etc.
  status: 'ACTIVE' | 'WARNING' | 'EXCEEDED' | 'SUSPENDED'
  currentUsage: number
  limitValue: number
  usagePercentage: number
  periodStart: DateTime
  periodEnd: DateTime
  isNotified: boolean
}
```

## 🔧 Configuração

### 1. Executar Migração
```bash
# Aplicar as mudanças no schema
pnpm prisma db push

# Ou executar a migração SQL diretamente
psql -d sua_database < apps/backend/prisma/migrations/add_token_usage_system.sql
```

### 2. Configurar Limites dos Planos
```bash
# Executar script de configuração
pnpm tsx apps/backend/scripts/setup-plan-limits.ts
```

### 3. Atualizar Módulos
Adicione o `TokenUsageModule` ao seu `AppModule`:

```typescript
import { TokenUsageModule } from './api/token-usage/token-usage.module';

@Module({
  imports: [
    // ... outros módulos
    TokenUsageModule,
  ],
})
export class AppModule {}
```

## 🚀 Como Usar

### Verificação Automática de Limites
O middleware `TokenLimitMiddleware` verifica automaticamente os limites antes de processar requisições de chat:

```typescript
// No ChatController, o middleware já está integrado
// Requisições serão bloqueadas automaticamente se excederem limites
```

### Registro Automático de Tokens
O `TokenUsageService` registra automaticamente o uso após cada resposta:

```typescript
// Integrado no ChatService.streamChatResponse()
// Calcula tokens de entrada e saída automaticamente
// Registra no banco de dados com metadados
```

### APIs de Relatórios

#### Relatório Geral de Uso
```http
GET /api/token-usage/report?period=monthly&startDate=2024-01-01&endDate=2024-01-31
```

#### Uso Atual
```http
GET /api/token-usage/current-usage
```

#### Limites do Plano
```http
GET /api/token-usage/limits
```

#### Alertas de Limite
```http
GET /api/token-usage/alerts?status=WARNING
```

#### Uso por Agente
```http
GET /api/token-usage/usage-by-agent?period=monthly
```

#### Uso por Usuário
```http
GET /api/token-usage/usage-by-user?period=monthly
```

## 📊 Exemplos de Resposta

### Relatório de Uso
```json
{
  "success": true,
  "data": {
    "aggregations": [
      {
        "id": "agg-1",
        "workspaceId": "ws-1",
        "totalTokens": 15000,
        "totalCost": 0.45,
        "requestCount": 50,
        "periodStart": "2024-01-01T00:00:00.000Z",
        "user": {
          "id": "user-1",
          "name": "João Silva",
          "email": "joao@empresa.com"
        }
      }
    ],
    "limits": {
      "monthlyTokenLimit": 200000,
      "dailyTokenLimit": 8000,
      "maxTokensPerRequest": 8000
    },
    "summary": {
      "totalTokens": 15000,
      "totalCost": 0.45,
      "totalRequests": 50
    }
  }
}
```

### Verificação de Limites
```json
{
  "success": true,
  "data": {
    "allowed": true,
    "limits": {
      "monthlyTokenLimit": 200000,
      "dailyTokenLimit": 8000
    },
    "currentUsage": {
      "totalTokens": 15000,
      "usagePercentage": 7.5
    }
  }
}
```

### Erro de Limite Excedido
```json
{
  "statusCode": 403,
  "message": "Limite mensal de tokens atingido",
  "error": "TOKEN_LIMIT_EXCEEDED",
  "details": {
    "currentUsage": {
      "totalTokens": 200000,
      "usagePercentage": 100
    },
    "limits": {
      "monthlyTokenLimit": 200000
    }
  }
}
```

## 🔍 Monitoramento

### Logs
O sistema gera logs detalhados com emojis para facilitar o debugging:
- 🚀 Início de verificação de limites
- ✅ Verificação passou
- 🚫 Limite atingido
- 💰 Token usage registrado
- ❌ Erros

### Alertas
Alertas são criados automaticamente quando:
- 80% do limite é atingido (WARNING)
- 100% do limite é atingido (EXCEEDED)
- Serviço é suspenso (SUSPENDED)

## 🧪 Testes

Execute os testes do sistema:
```bash
# Testes unitários
pnpm test token-usage.service.spec.ts

# Testes de integração
pnpm test:e2e token-usage
```

## ⚡ Performance

### Otimizações Implementadas
- **Agregações em Cache**: Valores pré-calculados para consultas rápidas
- **Índices de Banco**: Otimizados para consultas por workspace, usuário e data
- **Fail-Safe**: Sistema continua funcionando mesmo com erros de tracking
- **Background Processing**: Agregações são atualizadas em background

### Recomendações
- Execute limpeza periódica de dados antigos
- Monitore o crescimento das tabelas de token usage
- Configure alertas de sistema para limites críticos

## 🔧 Personalização

### Adicionando Novos Modelos
Edite o objeto `MODEL_PRICING` em `token-usage.service.ts`:

```typescript
const MODEL_PRICING: Record<string, ModelPricing> = {
  'novo-modelo': {
    inputTokenPrice: 0.001,
    outputTokenPrice: 0.002,
    provider: 'novo-provider',
  },
};
```

### Configurando Novos Limites
Use o script `setup-plan-limits.ts` como base ou configure diretamente no banco:

```typescript
await prisma.planLimits.create({
  data: {
    productId: 'produto-id',
    monthlyTokenLimit: 100000,
    // ... outros limites
  },
});
```

## 🐛 Troubleshooting

### Problema: Limites não estão sendo verificados
- Verifique se o middleware está configurado corretamente
- Confirme se o workspace tem subscription ativa
- Verifique logs para erros de configuração

### Problema: Tokens não estão sendo registrados
- Confirme se o TokenUsageService está injetado no ChatService
- Verifique se não há erros na integração com o Agno
- Confirme se as tabelas foram criadas corretamente

### Problema: Performance lenta
- Verifique se os índices foram criados
- Considere limpar dados antigos
- Monitore o tamanho das tabelas de agregação

## 📞 Suporte

Para dúvidas ou problemas:
1. Verifique os logs do sistema
2. Consulte os testes para exemplos de uso
3. Revise a documentação do Prisma para queries customizadas
