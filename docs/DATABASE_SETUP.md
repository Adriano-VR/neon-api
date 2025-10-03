# 🗄️ Configuração do Banco de Dados

## Problema: Extensão pgvector não habilitada

O Supabase (PostgreSQL) não tem a extensão `pgvector` habilitada por padrão, o que causa erro ao tentar usar o tipo `vector(384)` nas migrações.

## ✅ Solução Definitiva

### 1. Schema do Prisma Atualizado

O arquivo `prisma/schema.prisma` agora inclui a extensão:

```prisma
generator client {
  provider = "prisma-client-js"
  previewFeatures = ["postgresqlExtensions"]  // ← Feature preview necessária
}

datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
  extensions = [vector]  // ← Extensão pgvector habilitada
}
```

**⚠️ Importante:** A feature preview `postgresqlExtensions` é necessária para usar a propriedade `extensions`.

### 2. Scripts de Setup

#### `scripts/setup-database.ts`
- Script que sempre habilita a extensão `pgvector`
- Verifica se a extensão foi criada com sucesso
- Pode ser executado independentemente

#### `scripts/migrate-with-setup.ts`
- Script que executa o setup antes das migrações
- Garante que todas as extensões estejam habilitadas
- Executa as migrações do Prisma automaticamente

### 3. Comandos Disponíveis

```bash
# Configurar apenas o banco (habilitar extensões)
pnpm run db:setup

# Migrar com setup automático (RECOMENDADO)
pnpm run db:migrate:safe

# Comandos tradicionais do Prisma (podem falhar sem setup)
pnpm prisma migrate deploy
pnpm prisma db push
```

## 🚀 Como Usar

### Para Novos Ambientes

1. Execute o setup primeiro:
```bash
pnpm run db:setup
```

2. Execute as migrações:
```bash
pnpm run db:migrate:safe
```

### Para Casos de Erro

Se você deletar as migrations e recriar:

1. **SEMPRE** execute o setup primeiro:
```bash
pnpm run db:setup
```

2. Depois execute as migrações:
```bash
pnpm run db:migrate:safe
```

## ⚠️ Importante

- **NUNCA** execute migrações que usam `vector` sem habilitar a extensão primeiro
- O comando `pnpm run db:migrate:safe` é a forma mais segura
- Se você deletar as migrations, sempre execute o setup antes de recriar

## 🔧 Troubleshooting

### Erro: "type vector does not exist"

**Solução:**
```bash
pnpm run db:setup
pnpm run db:migrate:safe
```

### Erro: "migration failed to apply"

**Solução:**
```bash
# Marcar migração como resolvida (se necessário)
pnpm prisma migrate resolve --applied <migration_name>

# Executar setup e migração
pnpm run db:setup
pnpm run db:migrate:safe
```

## 📝 Logs

Os scripts incluem logs coloridos e emojis para facilitar o acompanhamento:

- 🔧 Configurando banco de dados...
- 📦 Habilitando extensão pgvector...
- ✅ Extensão pgvector habilitada com sucesso!
- 🎉 Extensão pgvector confirmada no banco de dados!
- 📋 Executando migrações...
- ✅ Migração concluída com sucesso!
