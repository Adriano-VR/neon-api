# 🚀 Integração com Google Cloud Scheduler

Este documento explica como usar a integração com Google Cloud Scheduler para substituir o sistema interno de workers de tasks.

## 📋 Visão Geral

A integração permite que as tasks sejam executadas pelo Google Cloud Scheduler em vez do worker interno, oferecendo:

- ✅ Agendamento mais confiável
- ✅ Escalabilidade automática
- ✅ Retry automático configurável
- ✅ Monitoramento integrado
- ✅ Controle de concorrência

## 🔧 Configuração

### Variáveis de Ambiente

Adicione as seguintes variáveis ao seu arquivo `.env`:

```env
# Task Worker Configuration
TASK_WORKER_ENABLED=true
TASK_WORKER_INTERVAL=60000
TASK_WORKER_MAX_CONCURRENT=5
TASK_WORKER_TIMEOUT=3600000
TASK_WORKER_STREAM_TIMEOUT=120000

# Google Cloud Scheduler Configuration
USE_GOOGLE_CLOUD_SCHEDULER=true
GCLOUD_PROJECT_ID=supersquad-468119
GCLOUD_LOCATION=us-central1
GCLOUD_QUEUE_NAME=task-execution-queue
```

### Configuração do Google Cloud

1. **Habilitar APIs necessárias:**
```bash
gcloud services enable cloudscheduler.googleapis.com
gcloud services enable cloudtasks.googleapis.com
```

2. **Configurar autenticação:**
```bash
gcloud auth application-default login
```

3. **Configurar projeto:**
```bash
gcloud config set project supersquad-468119
```

## 🎯 Como Funciona

### Fluxo de Ativação de Task

1. **Task é ativada** (status: DRAFT → ACTIVE)
2. **Sistema verifica** se `USE_GOOGLE_CLOUD_SCHEDULER=true`
3. **Se habilitado:**
   - Cria job no Google Cloud Scheduler
   - Salva referência do job no metadata da task
   - Worker interno fica desabilitado
4. **Se desabilitado:**
   - Usa sistema interno (TaskQueue + TaskWorkerService)

### Fluxo de Execução

1. **Google Cloud Scheduler** executa job no horário agendado
2. **Faz requisição POST** para `/api/tasks/gcloud/execute`
3. **Backend processa** a TaskExecution
4. **Resultado é salvo** no banco de dados

### Fluxo de Desativação

1. **Task é desativada** (status: ACTIVE → DRAFT)
2. **Sistema remove** job do Google Cloud Scheduler
3. **Limpa metadata** da task

## 📡 Endpoints

### POST /api/tasks/gcloud/execute

Endpoint chamado pelo Google Cloud Scheduler para executar tasks.

**Request Body:**
```json
{
  "taskId": "task-uuid",
  "workspaceId": "workspace-uuid",
  "executionType": "scheduled",
  "executionId": "execution-uuid" // opcional
}
```

**Response:**
```json
{
  "success": true,
  "message": "TaskExecution executada com sucesso",
  "executionId": "execution-uuid",
  "taskId": "task-uuid",
  "result": { ... }
}
```

### POST /api/tasks/gcloud/health

Health check para verificar se o serviço está funcionando.

**Response:**
```json
{
  "success": true,
  "message": "Serviço funcionando corretamente",
  "timestamp": "2024-01-15T10:30:00Z",
  "service": "gcloud-task-executor"
}
```

## 🛠️ Scripts Utilitários

### Criar Job no Google Cloud Scheduler

```bash
npx tsx scripts/create-gcloud-scheduler-job.ts \
  --taskId=abc123 \
  --cron="0 */5 * * *" \
  --workspaceId=workspace-123 \
  --taskName="Minha Task"
```

### Remover Job do Google Cloud Scheduler

```bash
# Remover job específico
npx tsx scripts/delete-gcloud-scheduler-job.ts --jobName=task-abc123-1234567890

# Remover todos os jobs de uma task
npx tsx scripts/delete-gcloud-scheduler-job.ts --taskId=abc123

# Listar todos os jobs
npx tsx scripts/delete-gcloud-scheduler-job.ts --list
```

## 📊 Monitoramento

### Logs do Backend

O sistema gera logs detalhados com emojis para facilitar o debugging:

```
☁️ TaskService - Usando Google Cloud Scheduler para agendamento
✅ TaskService - Job criado no Google Cloud Scheduler: task-abc123-1234567890
🎯 TaskWorker - Executando TaskExecution abc123 via Google Cloud
✅ TaskWorker - TaskExecution abc123 executada com sucesso via Google Cloud
```

### Google Cloud Console

1. Acesse [Google Cloud Console](https://console.cloud.google.com)
2. Navegue para **Cloud Scheduler**
3. Visualize jobs, execuções e logs

### Comandos de Monitoramento

```bash
# Listar jobs
gcloud scheduler jobs list --location=us-central1 --project=supersquad-468119

# Ver logs de execução
gcloud logging read "resource.type=cloud_scheduler_job" --limit=50

# Executar job manualmente
gcloud scheduler jobs run task-abc123-1234567890 --location=us-central1 --project=supersquad-468119
```

## 🔄 Migração

### Migrar Tasks Existentes

Para migrar tasks existentes do sistema interno para o Google Cloud Scheduler:

1. **Habilitar Google Cloud Scheduler:**
```env
USE_GOOGLE_CLOUD_SCHEDULER=true
```

2. **Reiniciar aplicação** para aplicar configurações

3. **Reativar tasks** (DRAFT → ACTIVE) para criar jobs no Google Cloud

### Rollback

Para voltar ao sistema interno:

1. **Desabilitar Google Cloud Scheduler:**
```env
USE_GOOGLE_CLOUD_SCHEDULER=false
```

2. **Reiniciar aplicação**

3. **Reativar tasks** para usar sistema interno

## 🚨 Troubleshooting

### Problemas Comuns

#### Job não é criado
- ✅ Verificar se `USE_GOOGLE_CLOUD_SCHEDULER=true`
- ✅ Verificar se task tem frequência configurada
- ✅ Verificar logs do backend

#### Job não executa
- ✅ Verificar se endpoint está acessível
- ✅ Verificar autenticação do Google Cloud
- ✅ Verificar logs do Google Cloud Scheduler

#### Task não é executada
- ✅ Verificar se task está ativa (status: ACTIVE)
- ✅ Verificar se task pertence ao workspace correto
- ✅ Verificar logs do endpoint `/api/tasks/gcloud/execute`

### Comandos de Debug

```bash
# Verificar configuração
gcloud config list

# Testar conectividade
curl -X POST https://supersquad-backend.fly.dev/api/tasks/gcloud/health

# Ver logs em tempo real
gcloud logging tail "resource.type=cloud_scheduler_job"
```

## 📚 Referências

- [Google Cloud Scheduler Documentation](https://cloud.google.com/scheduler/docs)
- [Google Cloud Tasks Documentation](https://cloud.google.com/tasks/docs)
- [Cron Expression Guide](https://crontab.guru/)

## 🔧 Desenvolvimento

### Estrutura de Arquivos

```
apps/backend/src/
├── config/
│   └── task-worker.config.ts          # Configurações do worker
├── services/
│   └── google-cloud-scheduler.service.ts  # Serviço de integração
├── api/task/
│   ├── gcloud-task.controller.ts      # Controller para Google Cloud
│   ├── task-worker.service.ts         # Worker service atualizado
│   └── task.service.ts                # Task service atualizado
└── scripts/
    ├── create-gcloud-scheduler-job.ts # Script para criar jobs
    └── delete-gcloud-scheduler-job.ts # Script para remover jobs
```

### Testes

Para testar a integração:

1. **Criar task de teste**
2. **Ativar task** (deve criar job no Google Cloud)
3. **Executar job manualmente** para testar
4. **Verificar logs** e resultados
5. **Desativar task** (deve remover job)

### Contribuição

Ao contribuir com a integração:

1. ✅ Manter compatibilidade com sistema interno
2. ✅ Adicionar logs detalhados
3. ✅ Atualizar documentação
4. ✅ Testar cenários de erro
5. ✅ Seguir padrões de código existentes
