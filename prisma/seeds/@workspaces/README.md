# Seeds dos Workspaces

Esta pasta contém os seeds organizados por workspace, permitindo uma execução modular e específica para cada ambiente.

## Estrutura

```
@workspaces/
├── index.ts                    # Orquestrador principal dos seeds
├── run-workspace-seeds.ts      # Executável independente
├── supersquad.ts              # Seed do workspace compartilhado
├── marco-sulzbacher.ts        # Seed do workspace individual do Marco
├── thiago-gois.ts             # Seed do workspace individual do Thiago
├── victor-santos.ts           # Seed do workspace individual do Victor
├── danilo-gomes.ts            # Seed do workspace individual do Danilo
├── adriano-vargas.ts          # Seed do workspace individual do Adriano
└── README.md                  # Esta documentação
```

## Como Usar

### 1. Via Menu Interativo do Prisma Manager

```bash
cd apps/backend
pnpm run prisma
# Escolha a opção 5: "🏢 Executar Seeds dos Workspaces"
```

### 2. Via Comando Direto

```bash
cd apps/backend
pnpm run prisma workspaces
```

### 3. Execução Direta

```bash
cd apps/backend
tsx prisma/seeds/@workspaces/run-workspace-seeds.ts
```

## Workspaces Incluídos

### 🚀 Supersquad (Compartilhado)
- **Agentes**: 9 agentes especializados (vendas, suporte, marketing, desenvolvimento, análise, RH, financeiro, Genie, Supervisor Comercial)
- **Projetos**: 5 projetos específicos (Funil, Desenvolvimento de Produtos, Marketing e Growth, Suporte ao Cliente, Operações Internas)
- **Tasks**: 10 tasks específicas organizadas por projeto
- **Tags**: 10 tags específicas para organização
- **MCP Servers**: 7 servidores MCP específicos (Analytics, CRM, Marketing, Support, Development, Billing, AI)

### 📦 UPS (Compartilhado)
- **Agentes**: 5 agentes especializados (logística, atendimento, operações, vendas, tecnologia)
- **Projetos**: 5 projetos específicos (Otimização de Rotas, Expansão de Frotas, Digitalização de Processos, Sustentabilidade, Atendimento ao Cliente)
- **Tasks**: 10 tasks específicas organizadas por projeto
- **Tags**: 10 tags específicas para logística
- **MCP Servers**: 5 servidores MCP específicos (Tracking, Fleet Management, Route Optimization, Customer Service, Analytics)
- **Billing**: Enterprise (R$ 199,00)

### 🌟 Freespirit (Compartilhado)
- **Agentes**: 5 agentes especializados (criativo, arte, musical, literário, colaboração)
- **Projetos**: 5 projetos específicos (Projetos Artísticos, Produção Musical, Publicações Literárias, Eventos Criativos, Comunidade Freespirit)
- **Tasks**: 10 tasks específicas organizadas por projeto
- **Tags**: 10 tags específicas para criatividade
- **MCP Servers**: 5 servidores MCP específicos (Art Gallery, Music Studio, Publishing, Events, Community)
- **Billing**: Pro (R$ 99,00)

### 🧠 MenteSegura (Compartilhado)
- **Agentes**: 5 agentes especializados (acolhimento, psicologia, psiquiatria, terapia, prevenção)
- **Projetos**: 5 projetos específicos (Programa de Acolhimento, Terapias Especializadas, Prevenção e Educação, Tecnologia em Saúde Mental, Comunidade e Suporte)
- **Tasks**: 10 tasks específicas organizadas por projeto
- **Tags**: 10 tags específicas para saúde mental
- **MCP Servers**: 5 servidores MCP específicos (Patient Management, Therapy Tools, Telehealth, Education, Community)
- **Billing**: Pro (R$ 99,00)

### 👤 Workspaces Individuais

#### Marco Sulzbacher
- **Plano**: Pro (R$ 99,00)
- **Conteúdo**: 3 contatos, 1 fluxo, 1 agente, billing completo

#### Thiago Gois
- **Plano**: Plus (R$ 29,00)
- **Conteúdo**: 3 contatos, 1 fluxo, 1 agente, billing completo

#### Victor Santos
- **Plano**: Pro (R$ 99,00)
- **Conteúdo**: 3 contatos, 1 fluxo, 1 agente, billing completo

#### Danilo Gomes
- **Plano**: Plus (R$ 29,00)
- **Conteúdo**: 3 contatos, 1 fluxo, 1 agente, billing completo

#### Adriano Vargas
- **Plano**: Plus (R$ 29,00)
- **Conteúdo**: 3 contatos, 1 fluxo, 1 agente, billing completo

## Pré-requisitos

Antes de executar os seeds dos workspaces, certifique-se de que:

1. ✅ O schema do banco está sincronizado (`pnpm prisma db push`)
2. ✅ O cliente Prisma está gerado (`pnpm prisma generate`)
3. ✅ Os workspaces e profiles já existem no banco (execute o seed básico primeiro)

## Logs e Debugging

Cada seed inclui logs coloridos e emojis para facilitar o acompanhamento:

- 🚀 **Supersquad**: Logs em azul para o workspace compartilhado
- 👤 **Individuais**: Logs específicos para cada usuário
- ✅ **Sucesso**: Confirmações de cada etapa
- ❌ **Erro**: Mensagens de erro detalhadas

## Resumo de Execução

Ao final da execução, você verá um resumo completo:

```
📊 [Workspaces] Resumo dos seeds executados:
   🚀 Supersquad: ✅ Concluído
   👥 Workspaces individuais: 5 processados
      👤 Marco Sulzbacher: 3 contatos, 1 fluxos, 1 agentes, Pro (R$ 99,00)
      👤 Thiago Gois: 3 contatos, 1 fluxos, 1 agentes, Plus (R$ 29,00)
      👤 Victor Santos: 3 contatos, 1 fluxos, 1 agentes, Pro (R$ 99,00)
      👤 Danilo Gomes: 3 contatos, 1 fluxos, 1 agentes, Plus (R$ 29,00)
      👤 Adriano Vargas: 3 contatos, 1 fluxos, 1 agentes, Plus (R$ 29,00)
```

## Troubleshooting

### Erro: "Nenhum workspace encontrado"
Execute primeiro o seed básico para criar os workspaces:
```bash
pnpm run prisma seed
```

### Erro: "Nenhum profile encontrado"
Execute primeiro o seed básico para criar os profiles:
```bash
pnpm run prisma seed
```

### Erro de dependências
Certifique-se de que todas as dependências estão instaladas:
```bash
pnpm install
```


