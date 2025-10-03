# Seeds Básicos - Organização por Modelo

Este diretório contém os seeds básicos do sistema, organizados por modelo para facilitar a manutenção e execução.

## 📁 Estrutura dos Arquivos

### 🎯 Arquivo Principal
- **`seed.ts`** - Arquivo principal que orquestra todos os seeds

### 👥 Usuários e Autenticação
- **`users.ts`** - Criação de usuários no Supabase e perfis
- **`workspaces.ts`** - Criação de workspaces para cada usuário

### 🏢 Organização
- **`organization.ts`** - Criação da organização de exemplo

### 📱 Apps e Modelos
- **`providers-and-models.ts`** - Providers de IA e modelos disponíveis

### 💳 Billing e Planos
- **`plans.ts`** - Produtos, preços e sincronização com Stripe
- **`billing.ts`** - Assinaturas, contas e status de serviço
- **`subscriptions.ts`** - Subscriptions reais do Stripe

### 🔄 Fluxos e Automação
- **`flows.ts`** - Fluxos básicos para cada usuário
- **`sales-flow.ts`** - Flow de vendas completo para Pedro
- **`flow-tracking-examples.ts`** - Exemplos de tracking de execução

### 🤖 Agentes e MCP
- **`agents.ts`** - Agentes de IA para cada workspace
- **`mcp-servers.ts`** - Servidores MCP (AnyCrawl, UPS, WhatsApp)

### 📋 Projetos e Contatos
- **`projects.ts`** - Projetos com stages para cada workspace
- **`contacts.ts`** - Contatos de exemplo para cada workspace
- **`raw-contacts.ts`** - Contatos brutos para processamento

### 🎯 Boards e Kanban
- **`board.ts`** - Board de funil de vendas com listas e tags

## 🚀 Como Executar

### Execução Completa
```bash
# Executar todos os seeds básicos
pnpm run prisma:seed

# Ou diretamente
npx ts-node prisma/seeds/basic/seed.ts
```

### Execução Individual
```bash
# Apenas usuários
npx ts-node prisma/seeds/basic/users.ts

# Apenas providers
npx ts-node prisma/seeds/basic/providers-and-models.ts

# Apenas planos
npx ts-node prisma/seeds/basic/plans.ts

# Apenas MCP servers
npx ts-node prisma/seeds/basic/mcp-servers.ts
```

## 🔧 Configuração

### Variáveis de Ambiente Necessárias
```bash
# Supabase (para usuários autenticados)
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=

# Stripe (para billing real)
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=

# Z-AI (para modelos)
ZAI_API_KEY=
```

## 📊 O que é Criado

### 👥 Usuários (3)
- **Pedro Silva** (pedro@supersquad.com) - ADMIN
- **Maria Santos** (maria@supersquad.com) - EDITOR  
- **João Silva** (joao@supersquad.com) - ADMIN

### 🏢 Workspaces (3)
- 1 workspace por usuário com configurações personalizadas

### 📱 Providers e Modelos
- OpenAI (GPT-3.5, GPT-4o, GPT-4.1)
- Anthropic (Claude 3 Opus, Claude 3 Sonnet)
- Google (Gemini Pro, Gemini Flash)
- Z-AI (GLM-4.5 Flash, GLM-4.5, GLM-4.5 Air)
- DeepSeek (DeepSeek Coder, DeepSeek Chat)

### 💳 Planos de Billing
- **Free** - R$ 0,00/mês
- **Plus** - R$ 10,00/mês  
- **Plus+** - R$ 60,00/mês
- **Pro** - R$ 200,00/mês

### 🤖 Agentes (6)
- 2 agentes por workspace (Vendas + Suporte)

### 📋 Projetos (9)
- 3 projetos por workspace com stages completas

### 🔄 Fluxos
- Flow de vendas completo para Pedro
- Fluxos básicos para outros usuários

### 🚀 MCP Servers (3)
- AnyCrawl (web scraping)
- UPS (logística)
- WhatsApp (mensageria)

## 🎯 Ordem de Execução

1. **Providers e Modelos** - Base para agentes
2. **Usuários** - Criação de perfis
3. **Organização** - Estrutura organizacional
4. **Workspaces** - Ambientes de trabalho
5. **Planos** - Configuração de billing
6. **Agentes** - IA assistentes
7. **Projetos** - Estrutura de trabalho
8. **Contatos** - Dados de exemplo
9. **Fluxos** - Automações
10. **MCP Servers** - Integrações
11. **Billing** - Assinaturas e contas
12. **Subscriptions** - Sincronização Stripe

## 🔍 Debugging

### Logs Coloridos
Todos os seeds usam emojis e cores para facilitar o acompanhamento:
- 🟢 ✅ Sucesso
- 🟡 ⚠️ Aviso
- 🔴 ❌ Erro
- 🔄 Processando
- 📊 Estatísticas

### Execução Individual
Para debugar um seed específico, execute-o diretamente:
```bash
npx ts-node prisma/seeds/basic/users.ts
```

## 🧹 Limpeza

### Remover Dados de Seed
```bash
# Limpar billing seed
pnpm run clean-billing

# Reset completo do banco
pnpm run prisma:reset
```

## 📝 Manutenção

### Adicionar Novo Seed
1. Criar arquivo `novo-modelo.ts` na pasta `basic/`
2. Exportar função `seedNovoModelo()`
3. Importar no `seed.ts` principal
4. Adicionar na ordem de execução

### Modificar Seed Existente
1. Editar arquivo específico do modelo
2. Manter compatibilidade com imports
3. Testar execução individual
4. Verificar integração com seed principal

## 🚨 Troubleshooting

### Erro de Conexão
```bash
# Verificar se o banco está rodando
pnpm run prisma:studio

# Resetar conexão
pnpm run prisma:reset
```

### Erro de Stripe
```bash
# Verificar variáveis de ambiente
echo $STRIPE_SECRET_KEY

# Executar sem Stripe (usar IDs mock)
# Os seeds continuarão funcionando
```

### Erro de Supabase
```bash
# Verificar variáveis de ambiente
echo $SUPABASE_URL
echo $SUPABASE_SERVICE_ROLE_KEY

# Executar apenas localmente
# Usuários serão criados sem autenticação
```
