# 👥 Seeds de Usuários

Este diretório contém os seeds para criação de usuários autenticados e suas estruturas relacionadas.

## 📁 Estrutura

- `seed.ts` - Seed principal de usuários com workspaces
- `users-with-workspaces.ts` - Script independente para executar o seed
- `README.md` - Esta documentação

## 🚀 Como Executar

### Opção 1: Via Menu Interativo
```bash
cd apps/backend/prisma/seeds
ts-node run-seed.ts
# Escolha a opção 10: "Usuários com workspaces (NOVO)"
```

### Opção 2: Execução Direta
```bash
cd apps/backend/prisma/seeds
ts-node users-with-workspaces.ts
```

### Opção 3: Via Seed Principal
```bash
cd apps/backend/prisma/seeds
ts-node index.ts
# Executa todos os seeds incluindo usuários com workspaces
```

## 👤 Usuários Criados

O seed cria **5 usuários** com perfis diferentes:

| Nome | Email | Role | Especialidade | Workspace |
|------|-------|------|---------------|-----------|
| João Silva | joao@supersquad.com | admin | Desenvolvimento Full Stack | Workspace do João |
| Maria Santos | maria@supersquad.com | editor | Product Manager | Workspace da Maria |
| Pedro Costa | pedro@supersquad.com | viewer | UX/UI Designer | Workspace do Pedro |
| Ana Oliveira | ana@supersquad.com | admin | Marketing Digital | Workspace da Ana |
| Carlos Ferreira | carlos@supersquad.com | editor | Data Analyst | Workspace do Carlos |

## 🔑 Credenciais de Acesso

Todos os usuários usam a senha: **`123456`**

## 🏢 Workspaces Criados

Cada usuário recebe um workspace personalizado:

### Workspace do João
- **Tema**: Dark
- **Features**: development, collaboration, automation
- **Agente**: Assistente de Desenvolvimento

### Workspace da Maria
- **Tema**: Light
- **Features**: product-management, analytics, collaboration
- **Agente**: Assistente de Produto

### Workspace do Pedro
- **Tema**: Dark
- **Features**: design, prototyping, collaboration
- **Agente**: Assistente de Design

### Workspace da Ana
- **Tema**: Light
- **Features**: marketing, growth, analytics
- **Agente**: Assistente de Marketing

### Workspace do Carlos
- **Tema**: Dark
- **Features**: analytics, bi, data-science
- **Agente**: Assistente de Dados

## 🔗 Estrutura Criada

Para cada usuário, o seed cria:

1. **👤 Profile** - Perfil do usuário no Supabase Auth
2. **🏢 Workspace** - Workspace personalizado
3. **🔗 WorkspaceMember** - Vínculo como admin do workspace
4. **🎯 Workspace Selected** - Workspace definido como padrão
5. **🤖 Agent** - Agente especializado para o workspace

## 📊 Resultado Final

- ✅ **5 usuários** autenticados
- ✅ **5 workspaces** personalizados
- ✅ **5 agentes** especializados
- ✅ **5 vínculos** de workspace
- ✅ **5 workspaces** selecionados como padrão

## 🔧 Configuração

### Pré-requisitos

1. **Variáveis de Ambiente** configuradas:
   ```env
   SUPABASE_URL=sua_url_do_supabase
   SUPABASE_SERVICE_ROLE_KEY=sua_chave_service_role
   ```

2. **Banco de dados** sincronizado:
   ```bash
   npx prisma db push
   ```

3. **Prisma Client** gerado:
   ```bash
   npx prisma generate
   ```

### Dependências

- `@prisma/client` - Cliente do Prisma
- `@supabase/supabase-js` - Cliente do Supabase
- `ts-node` - Executor de TypeScript

## 🚨 Troubleshooting

### Erro: "Variáveis de ambiente do Supabase não configuradas"
- Verifique se `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` estão definidas no `.env`

### Erro: "Usuário já existe"
- O seed verifica usuários existentes e não duplica
- Para forçar recriação, limpe o banco primeiro

### Erro: "Apenas X usuários foram criados"
- Verifique a conexão com o Supabase
- Confirme se as credenciais estão corretas

## 🔄 Reutilização

O seed pode ser executado múltiplas vezes sem problemas:
- ✅ Usuários existentes são reutilizados
- ✅ Workspaces existentes são reutilizados
- ✅ Novos agentes são criados se necessário
- ✅ Vínculos são mantidos

## 📝 Logs

O seed fornece logs detalhados com emojis:
- ℹ️ Informações gerais
- ✅ Sucessos
- ⚠️ Avisos
- ❌ Erros
- 🔵 Ações em andamento
- 🟢 Conclusões
- 🎉 Sucessos finais
