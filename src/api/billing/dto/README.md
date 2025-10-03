# DTOs de Billing - Validação e Documentação

Este diretório contém os DTOs (Data Transfer Objects) para validação automática dos endpoints de billing.

## 📋 DTOs Disponíveis

### CreateSubscriptionDto
Valida dados para criar uma nova assinatura:
- `workspaceId`: UUID obrigatório do workspace
- `planId`: String obrigatória do ID do plano
- `addonIds`: Array opcional de strings com IDs dos addons

### CreateCheckoutSessionDto
Valida dados para criar sessão de checkout:
- `workspaceId`: UUID obrigatório do workspace
- `priceId`: String obrigatória do ID do preço no Stripe
- `successUrl`: URL válida obrigatória para sucesso
- `cancelUrl`: URL válida obrigatória para cancelamento
- `customerEmail`: Email opcional do cliente

### AddAddonsDto
Valida dados para adicionar addons:
- `addonIds`: Array obrigatório de strings com IDs dos addons

### BillingQueryDto
Valida parâmetros de query para listagem de planos:
- `workspaceId`: UUID opcional para filtrar planos

### AlertsQueryDto
Valida parâmetros de query para alertas:
- `isResolved`: Boolean opcional para filtrar por status

## 🔧 Funcionalidades Implementadas

1. **Validação Automática**: Todos os DTOs usam class-validator
2. **Transformação**: Dados são transformados automaticamente (ex: string "true" → boolean)
3. **Documentação OpenAPI**: Cada DTO tem documentação para Swagger
4. **Mensagens de Erro**: Mensagens personalizadas em português
5. **Whitelist**: Apenas propriedades definidas são aceitas

## 📖 Exemplos de Uso

### Criar Assinatura
```typescript
POST /billing/subscriptions
{
  "workspaceId": "550e8400-e29b-41d4-a716-446655440000",
  "planId": "plan_basic_monthly",
  "addonIds": ["addon_extra_storage"]
}
```

### Criar Sessão de Checkout
```typescript
POST /billing/checkout/sessions
{
  "workspaceId": "550e8400-e29b-41d4-a716-446655440000",
  "priceId": "price_1234567890abcdef",
  "successUrl": "https://app.supersquad.com/billing/success",
  "cancelUrl": "https://app.supersquad.com/billing/cancel",
  "customerEmail": "cliente@exemplo.com"
}
```

## ✅ Benefícios

- **Segurança**: Validação rigorosa de todos os dados de entrada
- **Documentação**: OpenAPI/Swagger automático
- **UX**: Mensagens de erro claras em português
- **Manutenibilidade**: Código mais limpo e organizado
- **Performance**: Validação rápida com class-validator
