# 🧩 Sistema de Billing Supersquad

## 📋 Visão Geral

O sistema de billing do Supersquad é uma solução completa para gerenciar assinaturas, pagamentos e marketplace com integração ao Stripe. O sistema suporta:

- **Assinaturas principais** com planos e addons
- **Marketplace** com split de pagamentos
- **Gestão de serviços** com suspensão automática
- **Relatórios financeiros** completos
- **Webhooks** do Stripe para sincronização

## 🏗️ Arquitetura

### Entidades Principais

#### 💳 Billing Core
- **`BillingPlan`**: Planos de assinatura (Starter, Pro, Enterprise)
- **`BillingAddon`**: Serviços adicionais compráveis
- **`BillingSubscription`**: Assinatura ativa do workspace
- **`BillingInvoice`**: Faturas geradas pelo Stripe
- **`BillingAccount`**: Conta de billing do workspace
- **`BillingTransaction`**: Transações financeiras

#### 🛒 Marketplace
- **`MarketplaceProduct`**: Produtos vendidos (agentes/squads)
- **`MarketplaceOrder`**: Pedidos de compra
- **`MarketplaceTransaction`**: Transações com split
- **`CreatorPayout`**: Pagamentos para criadores

#### 🔔 Service Management
- **`ServiceStatus`**: Status dos serviços do workspace
- **`BillingAlert`**: Alertas de billing e notificações

## 🚀 Configuração Inicial

### 1. Variáveis de Ambiente

Adicione ao seu `.env`:

```env
# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

### 2. Executar Setup

```bash
# Executar script de configuração
npm run tsx scripts/setup-billing.ts

# Ou manualmente:
npm run prisma migrate dev -- --name add_billing_system
npm run prisma generate
npx tsx prisma/seeds/basic/plans.ts
```

### 3. Configurar Webhook Stripe

Configure o webhook no dashboard do Stripe para:
```
URL: https://seu-dominio.com/billing/webhooks/stripe
Eventos: invoice.payment_succeeded, invoice.payment_failed, customer.subscription.updated, customer.subscription.deleted
```

## 📊 Planos Disponíveis

### 🎯 Starter ($29.99/mês)
- 5 agentes
- 3 squads
- 2 integrações
- 10GB storage
- 10k API calls/mês
- Suporte por email

### 🚀 Pro ($99.99/mês) - **Recomendado**
- 25 agentes
- 10 squads
- 5 integrações
- 100GB storage
- 100k API calls/mês
- Suporte prioritário
- Marketplace habilitado
- Analytics

### 🏢 Enterprise ($299.99/mês)
- Agentes ilimitados
- Squads ilimitados
- Integrações ilimitadas
- 1TB storage
- API calls ilimitados
- Suporte dedicado
- SSO
- Custom branding

## 🔧 Addons Disponíveis

- **Agentes Extras**: 10 agentes por $19.99/mês
- **Storage Extra**: 50GB por $9.99/mês
- **API Calls Extra**: 50k calls por $14.99/mês
- **Suporte Premium**: SLA 4h por $49.99/mês

## 🛒 Marketplace

### Criar Produto

```typescript
const product = await billingService.createMarketplaceProduct({
  name: "Agente de Vendas Avançado",
  description: "Agente especializado em vendas B2B",
  type: "AGENT",
  entityId: "agent-id",
  creatorId: "creator-id",
  workspaceId: "workspace-id",
  pricingType: "SUBSCRIPTION",
  price: 29.99,
  currency: "USD",
  interval: "MONTHLY",
  commissionRate: 0.10, // 10% para a plataforma
});
```

### Processar Compra

```typescript
const order = await billingService.processMarketplaceOrder({
  productId: "product-id",
  buyerId: "buyer-id",
  buyerWorkspaceId: "buyer-workspace-id",
  paymentMethodId: "pm_...",
});
```

### Split de Pagamento

O sistema automaticamente:
1. **Cobra o valor total** do comprador
2. **Retém a comissão** da plataforma (padrão: 10%)
3. **Transfere o valor** para o criador
4. **Registra todas as transações** para contabilidade

## 🔄 Fluxo de Assinatura

### 1. Criação de Assinatura

```typescript
const subscription = await billingService.createSubscription(
  "workspace-id",
  "plan-id",
  ["addon-id-1", "addon-id-2"]
);
```

**O que acontece:**
- ✅ Cria customer no Stripe
- ✅ Cria assinatura no Stripe
- ✅ Salva no banco de dados
- ✅ Cria conta de billing
- ✅ Cria status de serviço
- ✅ Adiciona addons se especificados

### 2. Processamento de Pagamentos

O sistema processa automaticamente via webhooks:

- **Pagamento Sucedido**: Ativa serviços, atualiza status
- **Pagamento Falhou**: Cria alerta, marca como inadimplente
- **Assinatura Atualizada**: Sincroniza mudanças
- **Assinatura Cancelada**: Suspende serviços

### 3. Suspensão de Serviços

```typescript
// Suspender por inadimplência
await billingService.suspendServicesForNonPayment("workspace-id");

// Reativar serviços
await billingService.reactivateServices("workspace-id");
```

## 📊 Relatórios Financeiros

### Relatório Completo

```typescript
const report = await billingService.getFinancialReport(
  "workspace-id",
  new Date("2024-01-01"),
  new Date("2024-12-31")
);
```

**Retorna:**
```json
{
  "period": { "startDate": "...", "endDate": "..." },
  "billing": {
    "totalRevenue": 2999.99,
    "totalExpenses": 500.00,
    "netRevenue": 2499.99,
    "transactions": 150
  },
  "marketplace": {
    "totalRevenue": 1500.00,
    "totalCommissions": 150.00,
    "netRevenue": 1350.00,
    "transactions": 50
  },
  "summary": {
    "totalRevenue": 4499.99,
    "totalExpenses": 650.00,
    "netRevenue": 3849.99
  }
}
```

## 🔔 Sistema de Alertas

### Tipos de Alerta

- **PAYMENT_FAILED**: Falha no pagamento
- **PAYMENT_DUE**: Pagamento vencido
- **SUBSCRIPTION_EXPIRING**: Assinatura expirando
- **TRIAL_ENDING**: Trial terminando
- **SUSPENSION_WARNING**: Aviso de suspensão
- **SERVICE_SUSPENDED**: Serviço suspenso

### Gerenciar Alertas

```typescript
// Listar alertas
const alerts = await prisma.billingAlert.findMany({
  where: { workspaceId: "workspace-id", isResolved: false }
});

// Marcar como resolvido
await prisma.billingAlert.update({
  where: { id: "alert-id" },
  data: { isResolved: true, resolvedAt: new Date() }
});
```

## 🛠️ API Endpoints

### Assinaturas

```http
POST /billing/subscriptions
GET /billing/plans
GET /billing/workspaces/:workspaceId (inclui dados da assinatura)
POST /billing/subscriptions/:subscriptionId/addons
DELETE /billing/subscriptions/:subscriptionId
```

### Marketplace

```http
POST /billing/marketplace/products
GET /billing/marketplace/products
POST /billing/marketplace/orders
GET /billing/creators/:creatorId/payouts
```

### Serviços

```http
GET /billing/workspaces/:workspaceId/service-status
POST /billing/workspaces/:workspaceId/reactivate
GET /billing/workspaces/:workspaceId/alerts
PUT /billing/alerts/:alertId/resolve
```

### Relatórios

```http
GET /billing/workspaces/:workspaceId/financial-report
GET /billing/subscriptions/:subscriptionId/invoices
GET /billing/workspaces/:workspaceId/payment-methods
```

### Webhooks

```http
POST /billing/webhooks/stripe
```

## 🔒 Segurança

### Validação de Webhooks

O sistema valida automaticamente a assinatura dos webhooks do Stripe:

```typescript
const stripeEvent = this.stripe.webhooks.constructEvent(
  JSON.stringify(event),
  signature,
  webhookSecret
);
```

### Controle de Acesso

- Todas as operações são validadas por workspace
- Usuários só podem acessar dados do seu workspace
- Operações sensíveis requerem autenticação

## 🧪 Testes

### Testar Criação de Assinatura

```bash
curl -X POST http://localhost:3000/billing/subscriptions \
  -H "Content-Type: application/json" \
  -d '{
    "workspaceId": "workspace-id",
    "planId": "plan-id",
    "addonIds": ["addon-id"]
  }'
```

### Testar Webhook

```bash
# Usar Stripe CLI para testar webhooks localmente
stripe listen --forward-to localhost:3000/billing/webhooks/stripe
```

## 📈 Monitoramento

### Logs

O sistema gera logs detalhados com emojis para facilitar o monitoramento:

```
🎯 Criando customer no Stripe...
✅ Customer criado com sucesso: cus_...
💳 Criando assinatura...
✅ Assinatura criada com sucesso: sub_...
💰 Processando pagamento sucedido...
✅ Pagamento processado com sucesso
```

### Métricas Importantes

- **Taxa de conversão** de trials para assinaturas
- **Churn rate** mensal
- **Receita recorrente mensal** (MRR)
- **Valor médio por cliente** (ARPU)
- **Comissões do marketplace**

## 🚨 Troubleshooting

### Problemas Comuns

1. **Webhook não processado**
   - Verificar `STRIPE_WEBHOOK_SECRET`
   - Verificar logs do servidor
   - Testar com Stripe CLI

2. **Assinatura não criada**
   - Verificar `STRIPE_SECRET_KEY`
   - Verificar se o plano existe
   - Verificar logs de erro

3. **Pagamento falhou**
   - Verificar dados do cartão
   - Verificar limite de crédito
   - Verificar configuração do Stripe

### Logs de Debug

```typescript
// Ativar logs detalhados
this.logger.debug('Dados da assinatura:', subscription);
this.logger.debug('Dados do webhook:', event);
```

## 🔄 Migrações

### Adicionar Novo Campo

```bash
# Gerar migração
npm run prisma migrate dev -- --name add_new_field

# Aplicar em produção
npm run prisma migrate deploy
```

### Rollback

```bash
# Reverter última migração
npm run prisma migrate reset
```

## 📚 Recursos Adicionais

- [Documentação do Stripe](https://stripe.com/docs)
- [Prisma Documentation](https://www.prisma.io/docs)
- [NestJS Documentation](https://docs.nestjs.com)

---

**🎉 Sistema de billing configurado e pronto para uso!**
