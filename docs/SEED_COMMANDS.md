# Comandos de Seed - Backend

Este documento descreve os comandos disponíveis para executar seeds no banco de dados do backend.

## 🎯 Prisma Manager

O Prisma Manager é uma interface interativa que facilita a execução de comandos do Prisma e seeds.

### Executar Menu Interativo

```bash
pnpm run cmd
```

### Comandos Disponíveis

#### 1. Comandos Básicos do Prisma
- **Generate**: Gera o cliente Prisma
- **Migrate Create**: Cria migração sem aplicar (desenvolvimento)
- **Migrate Deploy**: Aplica migrações em produção
- **Reset**: Reseta o banco de dados (CUIDADO!)
- **Seed**: Executa o seed do banco de dados
- **Studio**: Abre o Prisma Studio

#### 2. Seeds Específicos

##### 🌱 Seed Básico
Cria apps, models, agent básico e profiles.

```bash
pnpm run prisma:seed:basic
```

**Inclui:**
- Apps básicos (OpenAI, etc.)
- Models padrão
- Agent de exemplo
- Profiles para usuários do Supabase
- **Planos e preços** (Free, Plus, Pro)

##### 🤖 Seed de Agentes
Cria templates de agentes.

```bash
pnpm run prisma:seed:agents
```

##### 🎭 Seed Demo
Cria workspaces, usuários, organizações e dados de demonstração.

```bash
pnpm run prisma:seed:demo
```

##### 💳 Seed de Planos
Cria apenas os planos e preços (produtos do Stripe).

```bash
pnpm run prisma:seed:plans
```

**Planos incluídos:**
- **Free**: Plano gratuito com funcionalidades básicas
- **Plus**: Plano intermediário ($29/mês)
- **Pro**: Plano empresarial ($99/mês)

#### 3. Seeds Completos

##### 🌱 Seed Completo
Executa todos os seeds em sequência.

```bash
pnpm run prisma:seed
```

##### 🔄 Reset + Seed Completo
Reseta o banco e executa todos os seeds.

```bash
pnpm run prisma:reset-seed
```

## 📋 Estrutura dos Seeds

### Seed Básico (`prisma/seed.ts`)
- Apps e models básicos
- Agent de exemplo
- Profiles para usuários
- **Planos e preços** (novo!)

### Seed de Agentes (`prisma/seeds/agents/`)
- Templates de agentes
- Configurações de agentes

### Seed Demo (`prisma/seeds/demo/`)
- Workspaces de demonstração
- Organizações
- Usuários de teste
- Dados de exemplo

### Seed de Planos (`prisma/seeds/basic/plans.ts`)
- Produtos (Free, Plus, Pro)
- Preços mensais e anuais
- Configurações de limites
- Metadados do Stripe

## 🚀 Como Usar

### Primeira Configuração
```bash
# 1. Resetar e executar seed completo
pnpm run prisma:reset-seed

# 2. Ou executar seeds individualmente
pnpm run prisma:seed:basic
pnpm run prisma:seed:agents
pnpm run prisma:seed:demo
```

### Atualização de Planos
```bash
# Atualizar apenas os planos
pnpm run prisma:seed:plans
```

### Desenvolvimento
```bash
# Menu interativo para escolher o que executar
pnpm run cmd
```

## ⚠️ Importante

- O **Seed Básico** agora inclui automaticamente os **planos e preços**
- Use o **Reset + Seed** apenas em desenvolvimento
- Em produção, use apenas **Migrate Deploy**
- Os planos são vinculados ao Stripe, certifique-se de que as configurações estão corretas

## 🔧 Configuração do Stripe

Os planos criados estão configurados com IDs do Stripe. Certifique-se de que:

1. As variáveis de ambiente do Stripe estão configuradas
2. Os produtos existem no Stripe (ou serão criados automaticamente)
3. Os preços estão corretos para o ambiente (test/production)

## 📝 Logs

Todos os comandos incluem logs coloridos e emojis para facilitar o acompanhamento:

- 🌱 Seeds
- 💳 Planos e preços
- 🤖 Agentes
- 🎭 Dados de demonstração
- ✅ Sucesso
- ❌ Erro
- ⚠️ Aviso
