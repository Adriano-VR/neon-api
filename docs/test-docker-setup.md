# Setup PostgreSQL Docker para Testes

Este documento explica como configurar e usar o PostgreSQL Docker para executar os testes do backend.

## 📋 Pré-requisitos

- Docker instalado e rodando
- Docker Compose instalado
- pnpm instalado

## 🚀 Configuração Inicial

### 1. Iniciar o Container PostgreSQL

```bash
# Iniciar o container PostgreSQL para testes
pnpm run test:docker:start
```

O container será iniciado na porta `5433` para evitar conflitos com outros PostgreSQL locais.

### 2. Verificar Status

```bash
# Verificar se o container está rodando
pnpm run test:docker:status
```

### 3. Executar Testes

```bash
# Executar todos os testes com Docker automaticamente
pnpm run test:with-docker

# Ou executar testes de integração manualmente
pnpm run test:credential
```

## 🛠️ Comandos Disponíveis

| Comando                       | Descrição                                 |
| ----------------------------- | ----------------------------------------- |
| `pnpm run test:docker:start`  | Inicia o container PostgreSQL             |
| `pnpm run test:docker:stop`   | Para o container PostgreSQL               |
| `pnpm run test:docker:status` | Mostra o status do container              |
| `pnpm run test:docker:logs`   | Mostra os logs do container               |
| `pnpm run test:docker:clean`  | Remove container e volumes                |
| `pnpm run test:with-docker`   | Executa testes com Docker automaticamente |

## 📊 Configuração do Banco

- **Host**: localhost
- **Porta**: 5433
- **Database**: supersquad_test
- **Usuário**: postgres
- **Senha**: postgres
- **URL**: `postgresql://postgres:postgres@localhost:5433/supersquad_test`

## 🔧 Arquivos de Configuração

### Docker Compose (`docker-compose.test.yml`)

Configuração do container PostgreSQL com:

- PostgreSQL 15 Alpine
- Health checks
- Volume persistente
- Rede isolada

### Script de Gerenciamento (`scripts/docker-test-db.ts`)

Script TypeScript para gerenciar o container:

- Iniciar/parar container
- Verificar status
- Mostrar logs
- Limpar recursos

### Setup de Testes (`test/setup-env.ts`)

Configuração de ambiente para testes:

- Variáveis de ambiente
- URL do banco de teste
- Mocks de serviços externos

## 🧪 Executando Testes

### Testes de Integração

```bash
# Com Docker automático
pnpm run test:with-docker

# Manual (container deve estar rodando)
pnpm run test:credential
```

### Testes Unitários

```bash
pnpm run test:unit
```

### Todos os Testes

```bash
pnpm run test:all
```

## 🔍 Troubleshooting

### Container não inicia

```bash
# Verificar logs
pnpm run test:docker:logs

# Verificar status
pnpm run test:docker:status

# Reiniciar container
pnpm run test:docker:restart
```

### Porta em uso

Se a porta 5433 estiver em uso, edite o arquivo `docker-compose.test.yml` e altere a porta:

```yaml
ports:
  - '5434:5432' # Mude para 5434 ou outra porta livre
```

### Limpar tudo

```bash
# Remove container e volumes
pnpm run test:docker:clean

# Inicia novamente
pnpm run test:docker:start
```

## 📝 Notas Importantes

1. **Porta 5433**: Usada para evitar conflitos com PostgreSQL local
2. **Volume Persistente**: Dados são mantidos entre reinicializações
3. **Health Check**: Container só é considerado pronto quando saudável
4. **Timeout**: 60 segundos para aguardar container ficar saudável
5. **Isolamento**: Rede isolada para evitar conflitos

## 🔄 Workflow Recomendado

1. **Desenvolvimento**:

   ```bash
   pnpm run test:docker:start
   # Desenvolver e testar
   pnpm run test:credential
   ```

2. **CI/CD**:

   ```bash
   pnpm run test:with-docker
   ```

3. **Limpeza**:
   ```bash
   pnpm run test:docker:clean
   ```
