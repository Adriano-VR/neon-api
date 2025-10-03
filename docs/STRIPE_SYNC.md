# 🔄 Sincronização de Clientes com Stripe

## 📋 Visão Geral

Este documento explica como sincronizar clientes de seed (dados de teste) com o Stripe real, criando customers, produtos, preços e assinaturas válidas.

## 🚨 Problema

As assinaturas criadas nos seeds possuem IDs mock como:
- `cus_seed_123...` (customer ID)
- `sub_seed_456...` (subscription ID)

Esses IDs não existem no Stripe real, causando erros como:
```
Error: No such customer: 'cus_seed_880a4a54-0e02-48f4-ae6d-51744727aa11'
```

## ✅ Solução

### 1. Verificar Status Atual

Primeiro, verifique quais assinaturas precisam de sincronização:

```bash
cd apps/backend
pnpm run check-stripe-sync
```

**Saída esperada:**
```
🔍 Verificando status da sincronização com o Stripe...

📋 Assinaturas com dados de seed: 3

❌ Assinaturas que precisam de sincronização:
  - Workspace do Pedro (pedro@supersquad.com)
    Customer ID: cus_seed_123...
    Subscription ID: sub_seed_456...
  - Workspace do Maria (maria@supersquad.com)
    Customer ID: cus_seed_789...
    Subscription ID: sub_seed_012...

📊 RESUMO:
  - Assinaturas com seed: 3
  - Assinaturas sincronizadas: 0
  - Total de assinaturas: 3

💡 Para sincronizar, execute:
   npx tsx scripts/sync-stripe-customers.ts
```

### 2. Sincronizar com Stripe

Execute o script de sincronização:

```bash
pnpm run sync-stripe-customers
```

**O que o script faz:**

1. **🔍 Detecta assinaturas com IDs de seed**
2. **👤 Cria customers reais no Stripe** com email e nome do workspace
3. **📦 Cria produtos no Stripe** se não existirem
4. **💰 Cria preços no Stripe** se não existirem
5. **💳 Cria assinaturas reais no Stripe**
6. **🔄 Atualiza o banco** com os IDs reais do Stripe

**Saída esperada:**
```
🔄 Iniciando sincronização de clientes com o Stripe...

📋 Encontradas 3 assinaturas com dados de seed

🔄 Processando workspace: Workspace do Pedro
👤 Criando customer no Stripe para: pedro@supersquad.com
✅ Customer criado no Stripe: cus_1ABC123...
📦 Criando produto no Stripe: Pro
✅ Produto criado no Stripe: prod_1DEF456...
💰 Criando preço no Stripe para: Pro
✅ Preço criado no Stripe: price_1GHI789...
💳 Criando assinatura no Stripe...
✅ Assinatura criada no Stripe: sub_1JKL012...
✅ Assinatura atualizada no banco com IDs reais do Stripe

🎉 Sincronização concluída com sucesso!
✅ 3 assinaturas processadas
```

### 3. Verificar Sincronização

Após a sincronização, verifique novamente:

```bash
pnpm run check-stripe-sync
```

**Saída esperada após sincronização:**
```
🔍 Verificando status da sincronização com o Stripe...

📋 Assinaturas com dados de seed: 0

✅ Assinaturas sincronizadas com Stripe: 3

🔍 Verificando IDs no Stripe...
✅ Customer cus_1ABC123... existe no Stripe (pedro@supersquad.com)
✅ Subscription sub_1JKL012... existe no Stripe (active)

📦 Verificando produtos e preços...
✅ Produto Pro sincronizado (prod_1DEF456...)
  ✅ Preço 99.99 BRL sincronizado (price_1GHI789...)

📊 RESUMO:
  - Assinaturas com seed: 0
  - Assinaturas sincronizadas: 3
  - Total de assinaturas: 3

🎉 Todas as assinaturas estão sincronizadas com o Stripe!
```

## 🔧 Scripts Disponíveis

### `check-stripe-sync`
Verifica o status da sincronização:
```bash
pnpm run check-stripe-sync
```

### `sync-stripe-customers`
Sincroniza clientes de seed com o Stripe:
```bash
pnpm run sync-stripe-customers
```

### `clean-billing`
Limpa dados de seed (remove IDs mock):
```bash
pnpm run clean-billing
```

### `setup-billing`
Configuração completa do sistema de billing:
```bash
pnpm run setup-billing
```

## 🛡️ Segurança

### Variáveis de Ambiente

Certifique-se de que as variáveis do Stripe estão configuradas:

```env
# .env
STRIPE_SECRET_KEY=sk_test_... # ou sk_live_...
STRIPE_PUBLISHABLE_KEY=pk_test_... # ou pk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

### Modo de Teste vs Produção

- **Desenvolvimento**: Use `sk_test_...` (modo de teste)
- **Produção**: Use `sk_live_...` (modo de produção)

## 🔄 Fluxo de Sincronização

### 1. Detecção
```typescript
// Busca assinaturas com IDs de seed
const seedSubscriptions = await prisma.billingSubscription.findMany({
  where: {
    OR: [
      { stripeCustomerId: { contains: '_seed_' } },
      { stripeCustomerId: { startsWith: 'cus_seed_' } },
      { stripeSubscriptionId: { contains: '_seed_' } },
    ],
  },
});
```

### 2. Criação de Customer
```typescript
const stripeCustomer = await stripe.customers.create({
  email: customerEmail,
  name: customerName,
  metadata: {
    workspaceId: subscription.workspaceId,
    workspaceSlug: subscription.workspace.slug,
  },
});
```

### 3. Criação de Produto/Preço
```typescript
const stripeProduct = await stripe.products.create({
  name: product.name,
  description: product.description,
  metadata: {
    productId: product.id,
    slug: product.slug,
  },
});

const stripePrice = await stripe.prices.create({
  unit_amount: price.unitAmount,
  currency: price.currency.toLowerCase(),
  recurring: price.recurring,
  product: stripeProduct.id,
});
```

### 4. Criação de Assinatura
```typescript
const stripeSubscription = await stripe.subscriptions.create({
  customer: stripeCustomer.id,
  items: [{ price: stripePrice.id }],
  metadata: {
    workspaceId: subscription.workspaceId,
    priceId: price.id,
  },
});
```

### 5. Atualização do Banco
```typescript
await prisma.billingSubscription.update({
  where: { id: subscription.id },
  data: {
    stripeCustomerId: stripeCustomer.id,
    stripeSubscriptionId: stripeSubscription.id,
    status: 'ACTIVE',
    metadata: {
      ...subscription.metadata,
      syncedAt: new Date().toISOString(),
    },
  },
});
```

## 🚨 Troubleshooting

### Erro: "No such customer"
```bash
# Verificar se o customer existe
pnpm run check-stripe-sync

# Se não existir, sincronizar
pnpm run sync-stripe-customers
```

### Erro: "No such price"
```bash
# Verificar produtos e preços
pnpm run check-stripe-sync

# Se necessário, sincronizar produtos
pnpm run sync-stripe
```

### Erro: "Invalid API key"
```bash
# Verificar variáveis de ambiente
echo $STRIPE_SECRET_KEY

# Configurar corretamente
export STRIPE_SECRET_KEY=sk_test_...
```

## 📊 Monitoramento

### Logs de Sincronização
Os scripts geram logs detalhados:
- ✅ Sucesso: Verde
- ⚠️ Aviso: Amarelo  
- ❌ Erro: Vermelho

### Métricas
- Total de assinaturas processadas
- Tempo de sincronização
- Taxa de sucesso

## 🎯 Próximos Passos

1. **Executar verificação**: `pnpm run check-stripe-sync`
2. **Sincronizar se necessário**: `pnpm run sync-stripe-customers`
3. **Verificar novamente**: `pnpm run check-stripe-sync`
4. **Testar checkout**: Acessar a aba de billing no frontend

## 📞 Suporte

Se encontrar problemas:
1. Verifique os logs detalhados
2. Confirme as variáveis de ambiente
3. Execute `pnpm run check-stripe-sync` para diagnóstico
4. Consulte a documentação de troubleshooting
