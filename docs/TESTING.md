# Guia de Testes

Este documento descreve como configurar e executar os diferentes tipos de testes no projeto.

## Tipos de Testes

### 1. Testes Unitários (`.spec.ts`)

- **Objetivo**: Testar unidades isoladas de código (funções, métodos, classes)
- **Características**:
  - Rápidos de executar
  - Usam mocks para dependências
  - Não acessam banco de dados ou serviços externos
- **Comando**: `pnpm run test:unit`

### 2. Testes de Integração (`.credential.spec.ts`)

- **Objetivo**: Testar a integração entre componentes, com banco in-memory
- **Características**:
  - Usam SQLite in-memory
  - Testam fluxo completo de módulos NestJS
  - Não fazem requisições HTTP externas
- **Comando**: `pnpm run test:credential`

### 3. Testes E2E (`.e2e-spec.ts`)

- **Objetivo**: Testar a aplicação completa como um usuário final
- **Características**:
  - Sobem toda a aplicação NestJS
  - Usam banco de dados real (configurado para teste)
  - Fazem requisições HTTP reais
- **Comando**: `pnpm run test:e2e`

## Configuração do Ambiente

### Banco de Dados para Testes E2E

**Opção 1: Banco separado para testes (Recomendado)**

1. Crie um banco PostgreSQL separado para testes:

```sql
CREATE DATABASE test_db;
CREATE USER test WITH PASSWORD 'test';
GRANT ALL PRIVILEGES ON DATABASE test_db TO test;
```

2. Configure as variáveis de ambiente:

```bash
# .env.test (você deve criar este arquivo)
TEST_DATABASE_URL="postgresql://test:test@localhost:5432/test_db"
```

**Opção 2: Usar banco de desenvolvimento (Fallback)**

- Se `TEST_DATABASE_URL` não estiver configurado, os testes E2E usarão automaticamente o `DATABASE_URL`
- ⚠️ **Atenção**: Isso significa que os testes podem afetar dados de desenvolvimento

**Prioridade de configuração:**

1. `TEST_DATABASE_URL` (se configurado)
2. `DATABASE_URL` (fallback)
3. Erro se nenhum estiver configurado

### Esquemas Prisma

- **Produção**: `prisma/schema.prisma` (PostgreSQL)
- **Testes de Integração**: `prisma/schema-test.prisma` (SQLite)
- **Testes E2E**: `prisma/schema.prisma` (PostgreSQL de teste)

## Executando os Testes

### Comandos Disponíveis

```bash
# Todos os testes unitários
pnpm run test:unit

# Todos os testes de integração
pnpm run test:credential

# Todos os testes E2E
pnpm run test:e2e

# Todos os tipos de teste
pnpm run test:all

# Testes com cobertura
pnpm run test:cov

# Modo watch (desenvolvimento)
pnpm run test:watch
```

### Configurações do Jest

- **Unitários**: configuração principal no `package.json`
- **Integração**: `test/jest-credential.json`
- **E2E**: `test/jest-e2e.json`

## Estrutura de Arquivos

```
apps/backend/
├── src/
│   ├── **/*.spec.ts                    # Testes unitários
│   └── common/services/__tests__/      # Exemplo de organização
├── test/
│   ├── setup.ts                        # Setup para testes unitários
│   ├── setup-credential.ts            # Setup para testes de integração
│   ├── setup-e2e.ts                   # Setup para testes E2E
│   ├── *.credential.spec.ts           # Testes de integração
│   ├── *.e2e-spec.ts                  # Testes E2E
│   ├── jest-credential.json           # Config Jest para integração
│   └── jest-e2e.json                  # Config Jest para E2E
└── prisma/
    ├── schema.prisma                   # Schema principal (PostgreSQL)
    └── schema-test.prisma              # Schema para testes (SQLite)
```

## Exemplos de Testes

### Teste Unitário

```typescript
// src/common/services/__tests__/upload.service.spec.ts
describe('UploadService (Unit)', () => {
  let service: UploadService;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        UploadService,
        { provide: ConfigService, useValue: mockConfigService },
      ],
    }).compile();

    service = module.get<UploadService>(UploadService);
  });

  it('deve gerar nome único para arquivo', () => {
    const fileName = service.generateFileName('test.jpg');
    expect(fileName).toMatch(/^[a-f0-9\-]+\.jpg$/);
  });
});
```

### Teste de Integração

```typescript
// test/agent.credential.spec.ts
describe('AgentController (Credential)', () => {
  let app: INestApplication;
  let prismaService: PrismaService;

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AgentModule, PrismaModule],
    })
      .overrideProvider(PrismaService)
      .useValue(prisma) // SQLite in-memory
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('deve criar um novo agente', async () => {
    const response = await request(app.getHttpServer())
      .post('/agents')
      .send(createAgentDto)
      .expect(201);

    expect(response.body).toHaveProperty('id');
  });
});
```

### Teste E2E

```typescript
// test/app.e2e-spec.ts
describe('App E2E Tests', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe()); // Como na app real
    await app.init();
  });

  it('deve executar fluxo completo de CRUD', async () => {
    // Teste completo do fluxo de usuário
  });
});
```

## Boas Práticas

### Geral

- Use `describe` para agrupar testes relacionados
- Use `beforeEach`/`afterEach` para setup/cleanup
- Nomes descritivos para testes (`deve fazer X quando Y`)
- Um assert por teste quando possível

### Testes Unitários

- Mock todas as dependências externas
- Teste comportamentos, não implementação
- Foque em casos edge e validações

### Testes de Integração

- Teste fluxos completos de módulos
- Verifique interações entre componentes
- Use dados realistas mas simples

### Testes E2E

- Teste cenários de usuário completos
- Verifique validações e regras de negócio
- Inclua testes de performance quando relevante

## Troubleshooting

### Problemas Comuns

1. **Erro "table not found" em testes de integração**
   - Verifique se o `schema-test.prisma` está correto
   - Execute `pnpm prisma db push --schema=./prisma/schema-test.prisma`

2. **Testes E2E falhando por timeout**
   - Aumente o `testTimeout` no jest config
   - Verifique se o banco de teste está acessível

3. **Conflitos entre testes paralelos**
   - Use `--runInBand` para execução sequencial
   - Melhore o cleanup entre testes

4. **Mocks não funcionando**
   - Verifique se `jest.clearAllMocks()` está no `afterEach`
   - Confirme que os mocks estão no lugar certo

### Logs e Debug

```bash
# Debug de testes específicos
pnpm run test:debug -- --testNamePattern="nome do teste"

# Logs detalhados
DEBUG=* pnpm run test:e2e

# Executar um arquivo específico
pnpm jest test/agent.credential.spec.ts
```
