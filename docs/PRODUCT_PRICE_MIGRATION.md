# Migração de BillingPlan para Product/Price

## 📋 Resumo

Este documento descreve a migração do modelo `BillingPlan` para a nova estrutura `Product`/`Price` seguindo o padrão do Stripe, onde um Product pode ter múltiplos Prices.

## 🎯 Objetivos

- Alinhar a estrutura de cobrança com o padrão do Stripe
- Permitir múltiplos preços por produto (mensal, anual, etc.)
- Melhorar a flexibilidade de preços e planos
- Facilitar a integração com a API do Stripe

## 🔄 Mudanças Principais

### Modelos Anteriores
```prisma
model BillingPlan {
  id          String
  name        String
  price       Float
  currency    String
  interval    BillingInterval
  // ... outros campos
}
```

### Novos Modelos
```prisma
model Product {
  id          String
  name        String
  slug        String
  description String?
  active      Boolean
  // ... campos do Stripe Product
  prices      Price[]
}

model Price {
  id            String
  productId     String
  active        Boolean
  unitAmount    Int
  currency      String
  type          PriceType
  recurring     Json?
  // ... campos do Stripe Price
  product       Product
}
```

## 📊 Estrutura de Dados

### Product (Equivalente ao Stripe Product)
- **id**: Identificador único
- **name**: Nome do produto
- **slug**: Slug único para URLs
- **description**: Descrição do produto
- **active**: Se o produto está ativo
- **stripeProductId**: ID do produto no Stripe
- **images**: Array de URLs de imagens
- **marketingFeatures**: Recursos de marketing
- **limits**: Limites e recursos do produto (features, quotas, etc.)
- **metadata**: Metadados customizados

### Price (Equivalente ao Stripe Price)
- **id**: Identificador único
- **productId**: Referência ao produto
- **active**: Se o preço está ativo
- **stripePriceId**: ID do preço no Stripe
- **unitAmount**: Valor em centavos
- **currency**: Moeda (USD, BRL, etc.)
- **type**: Tipo (ONE_TIME, RECURRING)
- **recurring**: Configuração de recorrência
- **lookupKey**: Chave única para busca
- **nickname**: Nome amigável do preço

## 🚀 Como Usar

### 1. Criar um Produto
```typescript
const product = await prisma.product.create({
  data: {
    name: 'Plano Plus',
    slug: 'plus',
    description: 'Plano intermediário',
    active: true,
    stripeProductId: 'prod_xxx',
    limits: {
      modelsWithOwnKeys: -1,
      modelsWithCredits: 10,
      squads: 5,
      contacts: 5000,
      support: 'email',
      apiAccess: true,
    },
    metadata: {
      tier: 'plus',
    },
  },
});
```

### 2. Adicionar Preços ao Produto
```typescript
const monthlyPrice = await prisma.price.create({
  data: {
    productId: product.id,
    active: true,
    stripePriceId: 'price_xxx',
    unitAmount: 2900, // $29.00
    currency: 'USD',
    type: 'RECURRING',
    lookupKey: 'plus_monthly',
    nickname: 'Plus Monthly',
    recurring: {
      interval: 'month',
      interval_count: 1,
      trial_period_days: 14,
    },
  },
});
```

### 3. Buscar Produtos com Preços e Limites
```typescript
const products = await prisma.product.findMany({
  where: { active: true },
  include: {
    prices: {
      where: { active: true },
      orderBy: { unitAmount: 'asc' },
    },
  },
});

// Acessar limites do produto
const productLimits = products[0].limits;
console.log(`Limite de squads: ${productLimits.squads}`);
console.log(`Limite de contatos: ${productLimits.contacts}`);
```

## 🔧 Migração de Dados

### Script de Migração
Execute o script de migração para converter dados existentes:

```bash
npm run ts-node scripts/migrate-billing-plan-to-product.ts
```

### O que o Script Faz
1. Cria produtos baseados nos planos existentes
2. Cria preços para cada produto
3. Migra assinaturas existentes
4. Migra addons existentes

## 📝 Atualizações Necessárias

### Backend
- ✅ Serviço de billing atualizado
- ✅ Controller de billing atualizado
- ✅ Seeds atualizados
- ✅ Script de migração criado

### Frontend
- ⚠️ Atualizar hooks de billing
- ⚠️ Atualizar interfaces TypeScript
- ⚠️ Atualizar componentes de planos

### Testes
- ⚠️ Atualizar testes unitários
- ⚠️ Atualizar testes de integração

## 🔍 Exemplos de Uso

### Listar Produtos com Preços
```typescript
const products = await prisma.product.findMany({
  where: { active: true },
  include: {
    prices: {
      where: { active: true },
      orderBy: { unitAmount: 'asc' },
    },
  },
});

// Resultado:
// [
//   {
//     id: 'prod-free-001',
//     name: 'Free',
//     limits: {
//       squads: 1,
//       contacts: 100,
//       support: 'community'
//     },
//     prices: [
//       { id: 'price-free-monthly', unitAmount: 0, nickname: 'Free Monthly' }
//     ]
//   },
//   {
//     id: 'prod-plus-001',
//     name: 'Plus',
//     limits: {
//       squads: 5,
//       contacts: 5000,
//       support: 'email'
//     },
//     prices: [
//       { id: 'price-plus-monthly', unitAmount: 2900, nickname: 'Plus Monthly' },
//       { id: 'price-plus-annual', unitAmount: 27840, nickname: 'Plus Annual' }
//     ]
//   }
// ]
```

### Criar Assinatura
```typescript
const subscription = await prisma.billingSubscription.create({
  data: {
    workspaceId: 'workspace-123',
    priceId: 'price-plus-monthly',
    status: 'ACTIVE',
    currentPeriodStart: new Date(),
    currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
  },
});
```

## 🎉 Benefícios

1. **Flexibilidade**: Múltiplos preços por produto
2. **Padrão**: Segue o padrão do Stripe
3. **Escalabilidade**: Fácil adicionar novos preços
4. **Integração**: Melhor integração com Stripe
5. **Manutenibilidade**: Código mais limpo e organizado

## ⚠️ Considerações

- Backup dos dados antes da migração
- Testar em ambiente de desenvolvimento
- Atualizar documentação da API
- Treinar equipe sobre nova estrutura


