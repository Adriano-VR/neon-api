# 👥 Configuração de Usuários com Workspaces

## 📋 Resumo da Implementação

Esta configuração permite criar usuários autenticados com seus próprios workspaces personalizados, incluindo agentes especializados para cada perfil.

## 🚀 Como Executar

### 1. Via Menu Interativo (Recomendado)
```bash
cd apps/backend/prisma/seeds
ts-node run-seed.ts
# Escolha a opção 10: "Usuários com workspaces (NOVO)"
```

### 2. Execução Direta
```bash
cd apps/backend/prisma/seeds
ts-node users-with-workspaces.ts
```

### 3. Via Seed Principal (Todos os Seeds)
```bash
cd apps/backend/prisma/seeds
ts-node index.ts
```

### 4. Testar a Configuração
```bash
cd apps/backend/prisma/seeds
ts-node test-users-workspaces.ts
```

## 👤 Usuários Criados

| Nome | Email | Role | Especialidade | Workspace | Agente |
|------|-------|------|---------------|-----------|--------|
| João Silva | joao@supersquad.com | admin | Desenvolvimento Full Stack | Workspace do João | Assistente de Desenvolvimento |
| Maria Santos | maria@supersquad.com | editor | Product Manager | Workspace da Maria | Assistente de Produto |
| Pedro Costa | pedro@supersquad.com | viewer | UX/UI Designer | Workspace do Pedro | Assistente de Design |
| Ana Oliveira | ana@supersquad.com | admin | Marketing Digital | Workspace da Ana | Assistente de Marketing |
| Carlos Ferreira | carlos@supersquad.com | editor | Data Analyst | Workspace do Carlos | Assistente de Dados |

## 🔑 Credenciais de Acesso

**Senha para todos os usuários:** `123456`

## 🏢 Estrutura Criada

Para cada usuário, o sistema cria:

1. **👤 Profile** - Perfil autenticado no Supabase
2. **🏢 Workspace** - Workspace personalizado com tema e features
3. **🔗 WorkspaceMember** - Vínculo como administrador
4. **🎯 Workspace Selected** - Workspace definido como padrão
5. **🤖 Agent** - Agente especializado para o domínio

## 📁 Arquivos Modificados/Criados

### Novos Arquivos
- `users-with-workspaces.ts` - Script independente
- `test-users-workspaces.ts` - Script de teste
- `USERS_WORKSPACES_SETUP.md` - Esta documentação

### Arquivos Modificados
- `index.ts` - Integração com seed principal
- `users/seed.ts` - Função exportável `seedUsersWithWorkspaces`
- `users/README.md` - Documentação atualizada
- `run-seed.ts` - Nova opção no menu

## 🔧 Configuração Necessária

### Variáveis de Ambiente
```env
SUPABASE_URL=sua_url_do_supabase
SUPABASE_SERVICE_ROLE_KEY=sua_chave_service_role
```

### Dependências
```bash
pnpm install @supabase/supabase-js
```

### Banco de Dados
```bash
npx prisma db push
npx prisma generate
```

## 📊 Resultado Esperado

Após execução bem-sucedida:

- ✅ **5 usuários** autenticados no Supabase
- ✅ **5 workspaces** personalizados
- ✅ **5 agentes** especializados
- ✅ **5 vínculos** de workspace
- ✅ **5 workspaces** selecionados como padrão

## 🧪 Testando

Execute o script de teste para verificar se tudo foi criado corretamente:

```bash
ts-node test-users-workspaces.ts
```

O teste verifica:
- Usuários criados com emails corretos
- Workspaces com slugs únicos
- Agentes vinculados aos workspaces
- Vínculos de membros como admin
- Workspace selecionado para cada usuário

## 🔄 Reutilização

O seed é **idempotente** - pode ser executado múltiplas vezes:
- ✅ Usuários existentes são reutilizados
- ✅ Workspaces existentes são reutilizados
- ✅ Novos agentes são criados se necessário
- ✅ Vínculos são mantidos

## 🚨 Troubleshooting

### Erro: "Variáveis de ambiente do Supabase não configuradas"
```bash
# Verifique o arquivo .env
cat .env | grep SUPABASE
```

### Erro: "Usuário já existe"
- Normal, o seed verifica existência
- Para forçar recriação, limpe o banco primeiro

### Erro: "Apenas X usuários foram criados"
- Verifique conexão com Supabase
- Confirme credenciais corretas

## 📝 Logs

O sistema fornece logs detalhados:
- ℹ️ Informações gerais
- ✅ Sucessos
- ⚠️ Avisos
- ❌ Erros
- 🔵 Ações em andamento
- 🟢 Conclusões
- 🎉 Sucessos finais

## 🎯 Próximos Passos

1. **Testar login** com as credenciais criadas
2. **Verificar workspaces** no frontend
3. **Testar agentes** criados
4. **Personalizar** workspaces conforme necessário

## 📞 Suporte

Para dúvidas ou problemas:
1. Execute o script de teste
2. Verifique os logs de execução
3. Confirme variáveis de ambiente
4. Teste conexão com Supabase
