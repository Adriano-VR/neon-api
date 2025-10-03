# 🎯 Comandos do Prisma

Este documento descreve os comandos disponíveis para gerenciar o banco de dados usando Prisma.

## 📋 Comandos Disponíveis

### Comandos Básicos

| Comando | Descrição | Uso |
|---------|-----------|-----|
| `prisma:help` | Mostra todos os comandos disponíveis | `npm run prisma:help` |
| `prisma:generate` | Gera o cliente Prisma | `npm run prisma:generate` |
| `prisma:validate` | Valida o schema do Prisma | `npm run prisma:validate` |
| `prisma:format` | Formata o schema do Prisma | `npm run prisma:format` |

### Comandos de Banco de Dados

| Comando | Descrição | Uso |
|---------|-----------|-----|
| `prisma:push` | Aplica mudanças do schema para o banco (desenvolvimento) | `npm run prisma:push` |
| `prisma:migrate` | Cria e aplica uma nova migração | `npm run prisma:migrate` |
| `prisma:deploy` | Aplica migrações em produção | `npm run prisma:deploy` |
| `prisma:status` | Verifica o status das migrações | `npm run prisma:status` |
| `prisma:reset` | Reseta o banco de dados (CUIDADO!) | `npm run prisma:reset` |

### Comandos de Seed

| Comando | Descrição | Uso |
|---------|-----------|-----|
| `prisma:seed` | Executa o seed do banco de dados | `npm run prisma:seed` |
| `prisma:reset-seed` | Reset + Seed (reseta e popula o banco) | `npm run prisma:reset-seed` |

### Comandos de Desenvolvimento

| Comando | Descrição | Uso |
|---------|-----------|-----|
| `prisma:studio` | Abre o Prisma Studio | `npm run prisma:studio` |

## 🚀 Fluxo de Desenvolvimento

### 1. Primeira Configuração

```bash
# 1. Gerar cliente Prisma
npm run prisma:generate

# 2. Criar primeira migração
npm run prisma:migrate

# 3. Executar seed
npm run prisma:seed
```

### 2. Desenvolvimento Diário

```bash
# 1. Fazer alterações no schema.prisma
# 2. Validar o schema
npm run prisma:validate

# 3. Formatar o schema
npm run prisma:format

# 4. Aplicar mudanças (desenvolvimento)
npm run prisma:push

# 5. Ou criar migração (recomendado)
npm run prisma:migrate

# 6. Executar seed se necessário
npm run prisma:seed
```

### 3. Deploy em Produção

```bash
# 1. Aplicar migrações
npm run prisma:deploy

# 2. Verificar status
npm run prisma:status
```

## 🌱 Seed

O arquivo de seed está localizado em `prisma/seed.ts` e cria dados de exemplo para:

- ✅ Agentes
- ✅ Perfis de usuário
- ✅ Organizações
- ✅ Projetos
- ✅ Sonhos
- ✅ Metas
- ✅ Hábitos

### Executar Seed

```bash
# Executar apenas o seed
npm run prisma:seed

# Reset + Seed (reseta o banco e executa o seed)
npm run prisma:reset-seed
```

## 🔧 Configuração

### Variáveis de Ambiente

Certifique-se de que as seguintes variáveis estão configuradas no seu `.env`:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/database"
DIRECT_URL="postgresql://user:password@localhost:5432/database"
```

### Dependências

O script utiliza as seguintes dependências:

- `@prisma/client` - Cliente do Prisma
- `dotenv` - Carregamento de variáveis de ambiente
- `ts-node` - Execução de TypeScript

## 🐛 Troubleshooting

### Erro de Conexão com Banco

```bash
# Verificar se o banco está rodando
# Verificar as variáveis de ambiente
npm run prisma:validate
```

### Erro de Schema

```bash
# Formatar o schema
npm run prisma:format

# Validar o schema
npm run prisma:validate
```

### Reset Completo

```bash
# Reset completo do banco
npm run prisma:reset-seed
```

## 📝 Logs Coloridos

Todos os comandos incluem logs coloridos e emojis para facilitar o acompanhamento:

- 🚀 Executando comando
- ✅ Sucesso
- ❌ Erro
- 🔍 Validando
- 🔧 Gerando
- 🌱 Seed
- 🔄 Reset

## 🎯 Scripts Personalizados

O script `scripts/prisma-commands.ts` pode ser estendido para incluir comandos personalizados específicos do projeto.

### Adicionar Novo Comando

1. Edite o arquivo `scripts/prisma-commands.ts`
2. Adicione o novo comando no array `commands`
3. Adicione o case no switch da função `main()`
4. Adicione o script no `package.json`

## 📚 Recursos Adicionais

- [Documentação do Prisma](https://www.prisma.io/docs)
- [Prisma Studio](https://www.prisma.io/studio)
- [Migrações do Prisma](https://www.prisma.io/docs/concepts/components/prisma-migrate) 