# 🚀 Comandos Google Cloud Scheduler

Este documento contém exemplos práticos de comandos para gerenciar jobs no Google Cloud Scheduler.

## 📋 Comandos Básicos

### Criar Job para Executar Task

```bash
gcloud scheduler jobs create http task-worker-job \
    --schedule="0 */5 * * *" \
    --uri=https://supersquad-backend.fly.dev/api/tasks/gcloud/execute \
    --http-method=POST \
    --location=us-central1 \
    --project=supersquad-468119 \
    --headers="Content-Type=application/json" \
    --message-body='{"taskId":"SEU_TASK_ID_AQUI","workspaceId":"SEU_WORKSPACE_ID_AQUI","executionType":"scheduled"}' \
    --time-zone="America/Sao_Paulo" \
    --attempt-deadline=600s \
    --max-retry-attempts=3 \
    --max-retry-duration=1800s
```

### Exemplos de Expressões Cron

```bash
# A cada 5 minutos
--schedule="*/5 * * * *"

# A cada hora
--schedule="0 * * * *"

# A cada 2 horas
--schedule="0 */2 * * *"

# Diariamente às 9:00
--schedule="0 9 * * *"

# Segunda a sexta às 8:00
--schedule="0 8 * * 1-5"

# A cada 30 segundos (máximo do Cloud Scheduler)
--schedule="*/30 * * * * *"

# Mensalmente no dia 1 às 10:00
--schedule="0 10 1 * *"
```

## 🛠️ Comandos de Gerenciamento

### Listar Jobs

```bash
gcloud scheduler jobs list --location=us-central1 --project=supersquad-468119
```

### Executar Job Manualmente

```bash
gcloud scheduler jobs run task-worker-job --location=us-central1 --project=supersquad-468119
```

### Pausar Job

```bash
gcloud scheduler jobs pause task-worker-job --location=us-central1 --project=supersquad-468119
```

### Reativar Job

```bash
gcloud scheduler jobs resume task-worker-job --location=us-central1 --project=supersquad-468119
```

### Deletar Job

```bash
gcloud scheduler jobs delete task-worker-job --location=us-central1 --project=supersquad-468119
```

### Atualizar Job

```bash
gcloud scheduler jobs update http task-worker-job \
    --schedule="0 */10 * * *" \
    --location=us-central1 \
    --project=supersquad-468119
```

## 📊 Comandos de Monitoramento

### Ver Logs de Execução

```bash
gcloud logging read "resource.type=cloud_scheduler_job" --limit=50
```

### Ver Logs de Job Específico

```bash
gcloud logging read "resource.type=cloud_scheduler_job AND resource.labels.job_id=task-worker-job" --limit=20
```

### Ver Status de Job

```bash
gcloud scheduler jobs describe task-worker-job --location=us-central1 --project=supersquad-468119
```

## 🔧 Comandos de Configuração

### Configurar Projeto

```bash
gcloud config set project supersquad-468119
```

### Configurar Região

```bash
gcloud config set compute/region us-central1
```

### Verificar Configuração

```bash
gcloud config list
```

### Autenticar

```bash
gcloud auth application-default login
```

## 🚀 Exemplos Práticos

### Exemplo 1: Task que Executa a Cada 15 Minutos

```bash
gcloud scheduler jobs create http task-every-15min \
    --schedule="*/15 * * * *" \
    --uri=https://supersquad-backend.fly.dev/api/tasks/gcloud/execute \
    --http-method=POST \
    --location=us-central1 \
    --project=supersquad-468119 \
    --headers="Content-Type=application/json" \
    --message-body='{"taskId":"abc123","workspaceId":"workspace456","executionType":"scheduled"}' \
    --time-zone="America/Sao_Paulo"
```

### Exemplo 2: Task que Executa Diariamente às 2:00

```bash
gcloud scheduler jobs create http task-daily-2am \
    --schedule="0 2 * * *" \
    --uri=https://supersquad-backend.fly.dev/api/tasks/gcloud/execute \
    --http-method=POST \
    --location=us-central1 \
    --project=supersquad-468119 \
    --headers="Content-Type=application/json" \
    --message-body='{"taskId":"def789","workspaceId":"workspace456","executionType":"scheduled"}' \
    --time-zone="America/Sao_Paulo"
```

### Exemplo 3: Task que Executa Apenas em Dias Úteis às 9:00

```bash
gcloud scheduler jobs create http task-weekdays-9am \
    --schedule="0 9 * * 1-5" \
    --uri=https://supersquad-backend.fly.dev/api/tasks/gcloud/execute \
    --http-method=POST \
    --location=us-central1 \
    --project=supersquad-468119 \
    --headers="Content-Type=application/json" \
    --message-body='{"taskId":"ghi012","workspaceId":"workspace456","executionType":"scheduled"}' \
    --time-zone="America/Sao_Paulo"
```

## 🔍 Troubleshooting

### Verificar se Job Foi Criado

```bash
gcloud scheduler jobs list --location=us-central1 --project=supersquad-468119 --filter="name:task-worker-job"
```

### Testar Endpoint Manualmente

```bash
curl -X POST https://supersquad-backend.fly.dev/api/tasks/gcloud/execute \
  -H "Content-Type: application/json" \
  -d '{"taskId":"abc123","workspaceId":"workspace456","executionType":"scheduled"}'
```

### Verificar Health Check

```bash
curl -X POST https://supersquad-backend.fly.dev/api/tasks/gcloud/health
```

### Ver Logs de Erro

```bash
gcloud logging read "severity>=ERROR AND resource.type=cloud_scheduler_job" --limit=20
```

## 📚 Scripts Automatizados

### Usar Script de Criação

```bash
npx tsx scripts/create-gcloud-scheduler-job.ts \
  --taskId=abc123 \
  --cron="0 */5 * * *" \
  --workspaceId=workspace456 \
  --taskName="Minha Task Importante"
```

### Usar Script de Remoção

```bash
npx tsx scripts/delete-gcloud-scheduler-job.ts --taskId=abc123
```

### Listar Jobs com Script

```bash
npx tsx scripts/delete-gcloud-scheduler-job.ts --list
```

## 🎯 Dicas Importantes

1. **Sempre use timezone correto** (`America/Sao_Paulo`)
2. **Configure retry adequadamente** (3 tentativas, 30 min total)
3. **Use deadline de 10 minutos** para tasks longas
4. **Monitore logs regularmente** para detectar problemas
5. **Teste jobs manualmente** antes de confiar no agendamento
6. **Use nomes descritivos** para jobs
7. **Documente configurações** de cada job

## 🔗 Links Úteis

- [Google Cloud Scheduler Console](https://console.cloud.google.com/cloudscheduler)
- [Cron Expression Generator](https://crontab.guru/)
- [Google Cloud Scheduler Documentation](https://cloud.google.com/scheduler/docs)
- [Backend API Documentation](https://supersquad-backend.fly.dev/docs)
