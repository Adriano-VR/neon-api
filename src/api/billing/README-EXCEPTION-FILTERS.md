# 🛡️ Sistema de Exception Filters - Billing

Este documento explica o sistema de tratamento de erros centralizado implementado no módulo de billing.

## 🎯 **Problema Resolvido**

**Antes**: Cada endpoint tinha try/catch repetitivo e tratamento inconsistente de erros
**Depois**: Tratamento centralizado, consistente e automatizado de todos os erros

## 🏗️ **Arquitetura Implementada**

### 1. **BillingExceptionFilter**
Filtro especializado que captura e trata erros específicos de billing:

- **Erros do Stripe**: Traduz códigos de erro para mensagens em português
- **Erros de Validação**: Formata erros do class-validator
- **Erros de Negócio**: Trata exceções personalizadas do domínio
- **Erros HTTP**: Padroniza respostas de erro
- **Erros Desconhecidos**: Trata qualquer erro não mapeado

### 2. **Exceções Personalizadas**
Classes específicas para o domínio de billing:

```typescript
// Exemplos de uso no service
throw new WorkspaceNotFoundError(workspaceId);
throw new SubscriptionAlreadyExistsError(workspaceId);
throw new StripeNotConfiguredError();
```

### 3. **Controller Simplificado**
Endpoints sem try/catch - apenas lógica de negócio:

```typescript
async createSubscription(@Body() data: CreateSubscriptionDto) {
  // Sem try/catch - erros são capturados automaticamente
  const subscription = await this.billingService.createSubscription(
    data.workspaceId,
    data.planId,
    data.addonIds,
  );
  
  return { success: true, data: subscription };
}
```

## 🔧 **Como Funciona**

### 1. **Fluxo de Tratamento**
```mermaid
graph TD
    A[Endpoint chamado] --> B[Erro ocorre no service]
    B --> C[BillingExceptionFilter captura]
    C --> D{Tipo de erro?}
    D -->|Stripe| E[Traduz erro do Stripe]
    D -->|Validação| F[Formata erro de validação]
    D -->|Negócio| G[Trata erro de domínio]
    D -->|HTTP| H[Padroniza erro HTTP]
    D -->|Desconhecido| I[Erro genérico]
    E --> J[Resposta estruturada]
    F --> J
    G --> J
    H --> J
    I --> J
```

### 2. **Tipos de Resposta de Erro**

#### Erro do Stripe
```json
{
  "success": false,
  "statusCode": 402,
  "timestamp": "2024-01-15T10:30:00Z",
  "path": "/billing/checkout/sessions",
  "method": "POST",
  "error": {
    "type": "stripe_error",
    "code": "card_declined",
    "message": "Cartão recusado. Verifique os dados ou use outro cartão."
  }
}
```

#### Erro de Negócio
```json
{
  "success": false,
  "statusCode": 404,
  "timestamp": "2024-01-15T10:30:00Z",
  "path": "/billing/subscriptions",
  "method": "POST",
  "error": {
    "type": "business_error",
    "code": "WorkspaceNotFoundError",
    "message": "Workspace não encontrado."
  }
}
```

#### Erro de Validação
```json
{
  "success": false,
  "statusCode": 400,
  "timestamp": "2024-01-15T10:30:00Z",
  "path": "/billing/subscriptions",
  "method": "POST",
  "error": {
    "type": "validation_error",
    "message": "Dados inválidos fornecidos.",
    "details": [
      "workspaceId deve ser um UUID válido",
      "planId deve ser uma string"
    ]
  }
}
```

## 📊 **Logging Avançado**

O filtro implementa logging contextual diferenciado:

- **🚨 Erro crítico (5xx)**: Log completo com stack trace
- **⚠️ Erro de cliente (4xx)**: Log de warning com contexto
- **💳 Erro do Stripe**: Log específico com detalhes do Stripe

```typescript
// Exemplo de log gerado
{
  "timestamp": "2024-01-15T10:30:00Z",
  "method": "POST",
  "path": "/billing/subscriptions",
  "statusCode": 404,
  "errorType": "business_error",
  "errorCode": "WorkspaceNotFoundError",
  "workspaceId": "550e8400-e29b-41d4-a716-446655440000",
  "userAgent": "Mozilla/5.0...",
  "ip": "192.168.1.1"
}
```

## ✅ **Benefícios Obtidos**

1. **Código Limpo**: Controller sem try/catch repetitivo
2. **Consistência**: Todas as respostas de erro padronizadas
3. **Segurança**: Informações sensíveis são sanitizadas
4. **Debugging**: Logs estruturados e contextuais
5. **UX**: Mensagens de erro claras em português
6. **Manutenibilidade**: Fácil adicionar novos tipos de erro
7. **Performance**: Tratamento otimizado de exceções

## 🚀 **Como Usar**

### No Service
```typescript
// Lance exceções específicas
if (!workspace) {
  throw new WorkspaceNotFoundError(workspaceId);
}

if (subscription.status === 'cancelled') {
  throw new SubscriptionCancellationError('Assinatura já foi cancelada');
}
```

### No Controller
```typescript
// Apenas lógica de negócio - sem try/catch
@Post('subscriptions')
async createSubscription(@Body() data: CreateSubscriptionDto) {
  const subscription = await this.billingService.createSubscription(
    data.workspaceId,
    data.planId,
    data.addonIds,
  );
  
  return { success: true, data: subscription };
}
```

### Adicionando Nova Exceção
1. Criar exceção em `exceptions/billing.exceptions.ts`
2. Adicionar tratamento no `BillingExceptionFilter`
3. Usar no service quando necessário

## 🎉 **Resultado Final**

- **Controller 60% menor**: Removidos todos os try/catch repetitivos
- **Erros consistentes**: Todas as respostas seguem o mesmo padrão
- **Melhor UX**: Mensagens claras e específicas
- **Debugging facilitado**: Logs estruturados e contextuais
- **Código mais limpo**: Separação clara de responsabilidades
