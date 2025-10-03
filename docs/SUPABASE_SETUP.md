# Configuração do Supabase para Autenticação

## 📋 Pré-requisitos

Para que os seeds criem usuários autenticados no Supabase, você precisa configurar as seguintes variáveis de ambiente:

## 🔧 Variáveis de Ambiente

Adicione estas variáveis ao seu arquivo `.env`:

```env
# Configurações do Supabase
SUPABASE_URL="https://your-project.supabase.co"
SUPABASE_ANON_KEY="your-anon-key"
SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"
```

## 🚀 Como obter as credenciais

### 1. Criar projeto no Supabase
1. Acesse [supabase.com](https://supabase.com)
2. Crie uma nova conta ou faça login
3. Crie um novo projeto
4. Aguarde a configuração inicial

### 2. Obter as credenciais
1. No painel do seu projeto, vá para **Settings** > **API**
2. Copie as seguintes informações:
   - **Project URL** → `SUPABASE_URL`
   - **anon public** → `SUPABASE_ANON_KEY`
   - **service_role secret** → `SUPABASE_SERVICE_ROLE_KEY`

## 🔐 Configuração da Autenticação

### 1. Habilitar Email/Password
1. No painel do Supabase, vá para **Authentication** > **Providers**
2. Certifique-se de que **Email** está habilitado
3. Configure as opções de email conforme necessário

### 2. Configurar OAuth (Opcional)
Para login com Google:
1. Vá para **Authentication** > **Providers**
2. Habilite **Google**
3. Configure o Client ID e Client Secret do Google OAuth

## 🧪 Testando a Configuração

### 1. Executar o seed
```bash
pnpm prisma migrate reset --force
```

### 2. Verificar usuários criados
- No painel do Supabase, vá para **Authentication** > **Users**
- Você deve ver os usuários criados pelo seed

### 3. Fazer login
Use as credenciais:
- **Pedro Silva**: `pedro@supersquad.com` / `123456`
- **Maria Santos**: `maria@supersquad.com` / `123456`
- **João Silva**: `joao@supersquad.com` / `123456`

## 🔍 Troubleshooting

### Erro: "Variáveis do Supabase não configuradas"
- Verifique se as variáveis de ambiente estão configuradas corretamente
- Reinicie o servidor após adicionar as variáveis

### Erro: "Invalid API key"
- Verifique se está usando a `service_role` key (não a `anon` key)
- Certifique-se de que a URL do projeto está correta

### Usuários não aparecem no Supabase
- Verifique se o projeto está ativo
- Confirme se as credenciais estão corretas
- Verifique os logs do seed para erros específicos

## 📝 Notas Importantes

- A `service_role` key tem privilégios administrativos, mantenha-a segura
- Em produção, use variáveis de ambiente do seu provedor de hospedagem
- O seed criará usuários com email confirmado automaticamente
- Se o Supabase não estiver configurado, os usuários serão criados apenas no banco local
