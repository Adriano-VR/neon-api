# Modelo MCP Server

## Visão Geral

O modelo MCP Server foi criado para gerenciar servidores MCP (Model Context Protocol) no sistema. Este modelo permite configurar, monitorar e gerenciar conexões com servidores MCP que fornecem recursos e ferramentas para os agentes.

## Estrutura do Modelo

### McpServer (Tabela Principal)

O modelo principal `McpServer` contém as informações básicas do servidor:

- **id**: Identificador único do servidor
- **name**: Nome do servidor
- **description**: Descrição opcional
- **url**: URL do servidor
- **port**: Porta do servidor (opcional)
- **protocol**: Protocolo de comunicação (padrão: "http")
- **version**: Versão do servidor (opcional)
- **status**: Status atual do servidor (active, inactive, connecting, error, maintenance)
- **isActive**: Indica se o servidor está ativo
- **settings**: Configurações do servidor em formato JSON
- **metadata**: Metadados adicionais em formato JSON
- **createdAt/updatedAt/deletedAt**: Timestamps de criação, atualização e exclusão

### Relacionamentos

- **workspace**: Relacionamento com o workspace que possui o servidor
- **createdBy**: Relacionamento com o perfil que criou o servidor
- **resources**: Lista de recursos disponíveis no servidor
- **tools**: Lista de ferramentas disponíveis no servidor
- **connections**: Lista de conexões ativas
- **logs**: Logs do servidor

## Modelos Relacionados

### McpResource

Representa recursos disponíveis no servidor MCP:

- **id**: Identificador único
- **name**: Nome do recurso
- **description**: Descrição opcional
- **type**: Tipo do recurso
- **uri**: URI do recurso
- **mimeType**: Tipo MIME (opcional)
- **size**: Tamanho do recurso (opcional)
- **metadata**: Metadados adicionais
- **isActive**: Indica se o recurso está ativo

### McpTool

Representa ferramentas disponíveis no servidor MCP:

- **id**: Identificador único
- **name**: Nome da ferramenta
- **description**: Descrição opcional
- **inputSchema**: Schema de entrada em JSON
- **outputSchema**: Schema de saída em JSON
- **parameters**: Parâmetros da ferramenta
- **isActive**: Indica se a ferramenta está ativa

### McpConnection

Gerencia conexões com o servidor MCP:

- **id**: Identificador único
- **name**: Nome da conexão
- **description**: Descrição opcional
- **connectionType**: Tipo de conexão (websocket, http, grpc, tcp, udp)
- **status**: Status da conexão (pending, connected, disconnected, error, reconnecting)
- **settings**: Configurações da conexão
- **lastConnected**: Timestamp da última conexão
- **lastDisconnected**: Timestamp da última desconexão

### McpServerLog

Registra logs do servidor MCP:

- **id**: Identificador único
- **level**: Nível do log (debug, info, warning, error, critical)
- **message**: Mensagem do log
- **details**: Detalhes adicionais em JSON
- **timestamp**: Timestamp do log

## Enums

### McpServerStatus
- `active`: Servidor ativo e funcionando
- `inactive`: Servidor inativo
- `connecting`: Tentando conectar
- `error`: Erro no servidor
- `maintenance`: Em manutenção

### McpConnectionType
- `websocket`: Conexão WebSocket
- `http`: Conexão HTTP
- `grpc`: Conexão gRPC
- `tcp`: Conexão TCP
- `udp`: Conexão UDP

### McpConnectionStatus
- `pending`: Aguardando conexão
- `connected`: Conectado
- `disconnected`: Desconectado
- `error`: Erro na conexão
- `reconnecting`: Reconectando

### McpLogLevel
- `debug`: Log de debug
- `info`: Log informativo
- `warning`: Log de aviso
- `error`: Log de erro
- `critical`: Log crítico

## Índices

O modelo inclui índices para otimizar consultas:

- `[workspaceId, status]`: Para consultas por workspace e status
- `[createdById]`: Para consultas por criador
- `[serverId, type]`: Para recursos por servidor e tipo
- `[serverId, status]`: Para conexões por servidor e status
- `[workspaceId]`: Para conexões por workspace
- `[serverId, timestamp]`: Para logs por servidor e timestamp
- `[level, timestamp]`: Para logs por nível e timestamp

## Uso

Este modelo permite:

1. **Configurar servidores MCP** para diferentes workspaces
2. **Gerenciar recursos e ferramentas** disponíveis em cada servidor
3. **Monitorar conexões** e status dos servidores
4. **Registrar logs** para debugging e auditoria
5. **Controlar acesso** por workspace e usuário

## Exemplo de Uso

```typescript
// Criar um novo servidor MCP
const mcpServer = await prisma.mcpServer.create({
  data: {
    name: "Meu Servidor MCP",
    description: "Servidor para processamento de dados",
    url: "https://mcp.example.com",
    port: 8080,
    protocol: "https",
    status: "active",
    workspaceId: "workspace-id",
    createdById: "user-id",
    settings: {
      timeout: 30000,
      retries: 3
    }
  }
});

// Adicionar uma ferramenta ao servidor
const tool = await prisma.mcpTool.create({
  data: {
    name: "processData",
    description: "Processa dados de entrada",
    inputSchema: { type: "object", properties: { data: { type: "string" } } },
    outputSchema: { type: "object", properties: { result: { type: "string" } } },
    serverId: mcpServer.id
  }
});
```
