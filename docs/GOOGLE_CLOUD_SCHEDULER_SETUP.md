# Configuração do Google Cloud Scheduler

Este documento descreve como configurar o Google Cloud Scheduler para uso com o sistema de tasks agendadas.

## Variáveis de Ambiente

Adicione as seguintes variáveis ao seu arquivo `.env`:

```bash
# Configurações do Google Cloud Scheduler
USE_GOOGLE_CLOUD_SCHEDULER=true
GCLOUD_PROJECT_ID=your-google-cloud-project-id
GCLOUD_LOCATION=us-central1
GOOGLE_APPLICATION_CREDENTIALS=/path/to/your/service-account-key.json

# URL do backend (usado pelo Google Cloud Scheduler)
BACKEND_URL=https://your-backend-url.com

# API_KEY para autenticação das requisições (obrigatória)
API_KEY=your_api_key_here
```

## Configuração da Autenticação

### 1. Configurar API_KEY

A `API_KEY` é obrigatória para autenticar as requisições que o Google Cloud Scheduler fará ao seu backend. Esta chave deve ser a mesma configurada no seu `JwtAuthGuard`.

```bash
# No seu arquivo .env
API_KEY=your_secure_api_key_here
```

**Importante**: 
- A API_KEY deve ser uma string segura e única
- Ela será enviada no header `X-API-KEY` de todas as requisições do Google Cloud Scheduler
- Certifique-se de que esta chave está configurada no seu `JwtAuthGuard`

### 2. Criar uma Service Account

1. Acesse o [Google Cloud Console](https://console.cloud.google.com/)
2. Navegue para IAM & Admin > Service Accounts
3. Clique em "Create Service Account"
4. Preencha os detalhes:
   - Name: `supersquad-scheduler`
   - Description: `Service account for Supersquad task scheduling`
5. Clique em "Create and Continue"

### 2. Configurar Permissões

Adicione as seguintes roles à service account:
- `Cloud Scheduler Admin`
- `Cloud Scheduler Job Runner`

### 3. Gerar Chave de Autenticação

1. Na lista de service accounts, clique na que você criou
2. Vá para a aba "Keys"
3. Clique em "Add Key" > "Create new key"
4. Escolha "JSON" e clique em "Create"
5. Salve o arquivo JSON em um local seguro no seu servidor

### 4. Configurar Variável de Ambiente

```bash
export GOOGLE_APPLICATION_CREDENTIALS="/path/to/your/service-account-key.json"
```

## Configuração do Projeto

### 1. Habilitar APIs

Certifique-se de que as seguintes APIs estão habilitadas:
- Cloud Scheduler API
- Cloud Resource Manager API

### 2. Configurar Localização

O Google Cloud Scheduler está disponível nas seguintes regiões:
- `us-central1` (Iowa)
- `us-east1` (South Carolina)
- `us-east4` (Northern Virginia)
- `us-west1` (Oregon)
- `us-west2` (Los Angeles)
- `us-west3` (Salt Lake City)
- `us-west4` (Las Vegas)
- `europe-west1` (Belgium)
- `europe-west2` (London)
- `europe-west3` (Frankfurt)
- `europe-west4` (Netherlands)
- `europe-west6` (Zurich)
- `asia-east1` (Taiwan)
- `asia-northeast1` (Tokyo)
- `asia-southeast1` (Singapore)

## Uso do Serviço

O serviço `GoogleCloudSchedulerService` agora usa a biblioteca oficial `@google-cloud/scheduler` em vez de executar comandos via terminal.

### Endpoints Disponíveis

O sistema expõe os seguintes endpoints para o Google Cloud Scheduler:

- `POST /api/tasks/gcloud/execute` - Executa uma task agendada
- `POST /api/tasks/gcloud/health` - Health check do serviço

**Importante**: Estes endpoints são protegidos por autenticação via `X-API-KEY` header.

### Métodos Disponíveis

- `createScheduledTask()` - Cria um job agendado
- `deleteScheduledTask()` - Remove um job
- `listScheduledTasks()` - Lista todos os jobs
- `runScheduledTask()` - Executa um job manualmente

### Exemplo de Uso

```typescript
// Criar um job agendado
const result = await schedulerService.createScheduledTask(
  'task-123',
  '0 9 * * *', // Todos os dias às 9h
  'workspace-456',
  'Daily Report Task'
);

// Listar jobs
const jobs = await schedulerService.listScheduledTasks();

// Remover um job
await schedulerService.deleteScheduledTask('task-123-1234567890');
```

## Troubleshooting

### Erro de Rota Conflitante

Se você receber erro "Task com ID gcloud não encontrada", isso indica que a rota está sendo interceptada pelo `TaskController`. Para resolver:

1. **Verificar ordem dos controladores**: O `GCloudTaskController` deve estar registrado antes do `TaskController` no módulo
2. **Verificar rota**: Use `/api/tasks/gcloud/execute` (não `/api/tasks/gcloud`)
3. **Verificar autenticação**: Certifique-se de que a `X-API-KEY` está sendo enviada

### Erro de Autenticação

Se você receber erros de autenticação:

1. Verifique se o arquivo de credenciais existe e é válido
2. Confirme se a variável `GOOGLE_APPLICATION_CREDENTIALS` está definida
3. Verifique se a service account tem as permissões necessárias

### Erro de Permissão

Se você receber erros de permissão:

1. Verifique se a service account tem as roles necessárias
2. Confirme se as APIs estão habilitadas no projeto
3. Verifique se o projeto ID está correto

### Erro de Região

Se você receber erros de região:

1. Verifique se a região especificada em `GCLOUD_LOCATION` é válida
2. Confirme se o Cloud Scheduler está disponível na região escolhida

## Logs

O serviço gera logs detalhados para facilitar o debugging:

- `🚀` - Início de operações
- `✅` - Sucesso
- `❌` - Erros
- `⚠️` - Avisos
- `📊` - Informações detalhadas

## Migração

Se você estava usando a versão anterior com comandos `gcloud`, a migração é automática. Apenas certifique-se de:

1. Instalar a biblioteca: `pnpm add @google-cloud/scheduler`
2. Configurar as variáveis de ambiente
3. Configurar a autenticação
4. Testar o serviço

O serviço manterá a mesma interface, mas agora usará a biblioteca oficial do Google Cloud.
