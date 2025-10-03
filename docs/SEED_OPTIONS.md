# 🌱 Opções de Seed do Banco de Dados

Este documento explica as diferentes opções de seed disponíveis no script `pnpm cmd` do backend.

## 🎯 Como Usar

Execute o comando interativo:
```bash
pnpm cmd
```

Ou use comandos diretos:
```bash
# Menu interativo
pnpm cmd

# Seed básico
pnpm run prisma:seed:basic

# Seed de agentes
pnpm run prisma:seed:agents

# Seed demo
pnpm run prisma:seed:demo

# Seed completo
pnpm run prisma:seed

# Reset + Seed completo
pnpm run prisma:reset-seed
```

## 📁 Estrutura dos Seeds

### 🌱 Seed Básico (@basic/)
**Arquivo:** `prisma/seed.ts`

**Conteúdo:**
- Apps básicos (OpenAI, Google, etc.)
- Models padrão (GPT-3.5 Turbo, etc.)
- Profile básico para usuários
- Agente de exemplo
- Organização de exemplo

**Quando usar:**
- Configuração inicial do banco
- Apenas dados essenciais para funcionamento
- Ambiente de desenvolvimento básico

### 🤖 Seed de Agentes (@agents/)
**Arquivo:** `prisma/seeds/agents/agents-seed.ts`

**Conteúdo:**
- Templates de agentes especializados
- Agentes para diferentes setores (agricultura, saúde, marketing, etc.)
- Configurações de marketplace
- Agentes marcados como `is_template: true`

**Quando usar:**
- Adicionar agentes templates ao marketplace
- Popular catálogo de agentes disponíveis
- Configurar agentes para demonstração

### 🎭 Seed Demo (@demo/)
**Arquivo:** `prisma/seeds/demo/run-seed.ts`

**Conteúdo:**
- Workspaces de demonstração
- Usuários e organizações de teste
- Dados de billing e marketplace
- Contatos e canais de comunicação
- Fluxos de trabalho de exemplo

**Quando usar:**
- Ambiente de demonstração
- Testes com dados completos
- Apresentações para clientes

## 🔄 Fluxo Recomendado

### Para Desenvolvimento Inicial:
1. `pnpm run prisma:seed:basic` - Dados essenciais
2. `pnpm run prisma:seed:agents` - Agentes templates
3. `pnpm run prisma:seed:demo` - Dados de demonstração

### Para Reset Completo:
1. `pnpm run prisma:reset-seed` - Reset + todos os seeds

### Para Apenas Adicionar Agentes:
1. `pnpm run prisma:seed:agents` - Apenas agentes templates

## ⚠️ Observações Importantes

- **Seed Básico** deve ser executado primeiro, pois contém as dependências (apps, models)
- **Seed de Agentes** depende do seed básico para ter os models disponíveis
- **Seed Demo** pode ser executado independentemente, mas funciona melhor com dados básicos
- Todos os seeds usam `upsert` para evitar duplicação de dados
- Os logs são coloridos e incluem emojis para facilitar o acompanhamento

## 🐛 Troubleshooting

### Erro de Modelo não encontrado:
```bash
# Execute primeiro o seed básico
pnpm run prisma:seed:basic
```

### Erro de Schema inválido:
```bash
# Gere o cliente Prisma
pnpm run prisma:generate
```

### Problemas com migrações:
```bash
# Reset completo
pnpm run prisma:reset-seed
```

## 📝 Logs e Monitoramento

Todos os seeds incluem logs detalhados com:
- ✅ Sucesso (verde)
- ❌ Erro (vermelho)
- 🔄 Processamento (azul)
- ⚠️ Avisos (amarelo)
- 🎉 Conclusão (verde com emoji)

Os logs mostram o progresso em tempo real e facilitam a identificação de problemas.
