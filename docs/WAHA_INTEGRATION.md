# 🔗 Integração WAHA - WhatsApp HTTP API

**Versão:** 1.0.1  
**Última Atualização:** 26/08/2025  
**Status:** ✅ Conectividade e Sessões Testadas  
**URL:** https://waha.supersquad.app/

## 📋 Visão Geral

Este documento descreve a integração do backend com o WAHA (WhatsApp HTTP API) que está rodando no droplet `waha.supersquad.app`. O WAHA fornece uma API REST para interagir com o WhatsApp Web, permitindo envio e recebimento de mensagens.

## 🔐 Autenticação

### Configuração Atual

- **URL Base:** `https://waha.supersquad.app`
- **Método de Autenticação:** API Key
- **Header:** `X-API-Key: admin`
- **Status:** ✅ Funcionando

### Exemplo de Uso

```typescript
const headers = {
  'X-API-Key': 'admin',
  'Content-Type': 'application/json',
};

const response = await axios.get('https://waha.supersquad.app/api/sessions', {
  headers,
});
```

## 🧪 Resultados dos Testes

### ✅ Testes Concluídos

- **Conectividade:** WAHA acessível em https://waha.supersquad.app
- **Autenticação:** Funciona com `X-API-Key: admin`
- **API:** Endpoints respondendo corretamente
- **Documentação:** Swagger disponível
- **Sessões:** Criação, listagem e exclusão funcionando

### 📊 Descobertas Importantes

1. **IDs de Sessão:** O WAHA gera seus próprios IDs internos (ex: `session_01k3m33bnc4yenyj4hkat0ks44`)
2. **Status Inicial:** Sessões criadas começam com status `STOPPED`
3. **Webhook:** Configuração de webhook aceita URLs externas
4. **Engine:** Suporte para múltiplos engines (WEBJS, GOWS, NOWEB, VENOM)

### 📝 Exemplo de Resposta de Criação de Sessão

```json
{
  "name": "session_01k3m33bnc4yenyj4hkat0ks44",
  "status": "STOPPED",
  "config": {},
  "engine": {}
}
```

## 🏗️ Arquitetura da Integração

### Estrutura de Pastas

```
src/api/credential/waha/
├── waha.service.ts          # Serviço principal
├── waha.controller.ts       # Controller para endpoints
├── dto/                     # Data Transfer Objects
│   ├── create-session.dto.ts
│   ├── send-message.dto.ts
│   └── webhook-event.dto.ts
├── types/                   # Tipos TypeScript
│   ├── waha-session.types.ts
│   ├── waha-message.types.ts
│   └── waha-webhook.types.ts
└── tests/                   # Testes
    └── waha.service.spec.ts
```

## 🚀 Principais Funções a Implementar

### 1. Gerenciamento de Sessões

#### 1.1 Criar Sessão WhatsApp

```typescript
async createSession(sessionId: string, config?: SessionConfig): Promise<WahaSession>
```

- **Descrição:** Inicia uma nova sessão do WhatsApp Web
- **Parâmetros:**
  - `sessionId`: ID único da sessão (WAHA gera ID interno)
  - `config`: Configurações opcionais (engine, proxy, etc.)
- **Retorna:** Dados da sessão criada com ID interno do WAHA
- **Endpoint WAHA:** `POST /api/sessions`
- **Status:** ✅ Testado

#### 1.2 Listar Sessões

```typescript
async getSessions(): Promise<WahaSession[]>
```

- **Descrição:** Lista todas as sessões ativas
- **Retorna:** Array de sessões
- **Endpoint WAHA:** `GET /api/sessions`
- **Status:** ✅ Testado

#### 1.3 Deletar Sessão

```typescript
async deleteSession(sessionId: string): Promise<void>
```

- **Descrição:** Remove uma sessão específica
- **Parâmetros:** `sessionId`: ID interno da sessão (gerado pelo WAHA)
- **Endpoint WAHA:** `DELETE /api/sessions/{sessionId}`
- **Status:** ✅ Testado

#### 1.4 Verificar Status da Sessão

```typescript
async getSessionStatus(sessionId: string): Promise<SessionStatus>
```

- **Descrição:** Verifica o status atual da sessão
- **Retorna:** Status (CONNECTED, DISCONNECTED, QR_CODE, STOPPED, etc.)
- **Endpoint WAHA:** `GET /api/sessions/{sessionId}`
- **Status:** ⚠️ Precisa usar ID interno do WAHA

### 2. Envio de Mensagens

#### 2.1 Enviar Mensagem de Texto

```typescript
async sendTextMessage(
  sessionId: string,
  to: string,
  text: string,
  options?: MessageOptions
): Promise<MessageResponse>
```

- **Descrição:** Envia mensagem de texto
- **Parâmetros:**
  - `sessionId`: ID interno da sessão (gerado pelo WAHA)
  - `to`: Número do destinatário (formato: 5511999999999@s.whatsapp.net)
  - `text`: Conteúdo da mensagem
  - `options`: Opções extras (reply, mentions, etc.)
- **Endpoint WAHA:** `POST /api/sessions/{sessionId}/messages`
- **Status:** 🔄 A implementar

#### 2.2 Enviar Mídia

```typescript
async sendMediaMessage(
  sessionId: string,
  to: string,
  media: MediaFile,
  caption?: string
): Promise<MessageResponse>
```

- **Descrição:** Envia arquivo de mídia (imagem, vídeo, áudio, documento)
- **Parâmetros:**
  - `media`: Arquivo de mídia (base64 ou URL)
  - `caption`: Legenda opcional
- **Endpoint WAHA:** `POST /api/sessions/{sessionId}/messages`
- **Status:** 🔄 A implementar

#### 2.3 Enviar Localização

```typescript
async sendLocation(
  sessionId: string,
  to: string,
  latitude: number,
  longitude: number,
  description?: string
): Promise<MessageResponse>
```

- **Descrição:** Envia localização
- **Endpoint WAHA:** `POST /api/sessions/{sessionId}/messages`
- **Status:** 🔄 A implementar

### 3. Recebimento de Mensagens

#### 3.1 Configurar Webhook

```typescript
async setWebhook(sessionId: string, webhookUrl: string): Promise<void>
```

- **Descrição:** Configura webhook para receber mensagens
- **Parâmetros:**
  - `sessionId`: ID interno da sessão
  - `webhookUrl`: URL do webhook no backend
- **Endpoint WAHA:** `POST /api/sessions/{sessionId}/webhook`
- **Status:** ✅ Configuração testada

#### 3.2 Processar Eventos do Webhook

```typescript
async handleWebhookEvent(event: WahaWebhookEvent): Promise<void>
```

- **Descrição:** Processa eventos recebidos do webhook
- **Eventos:** messages, connection, contacts, etc.
- **Status:** 🔄 A implementar

### 4. Gerenciamento de Contatos

#### 4.1 Listar Contatos

```typescript
async getContacts(sessionId: string): Promise<Contact[]>
```

- **Descrição:** Lista contatos da sessão
- **Endpoint WAHA:** `GET /api/sessions/{sessionId}/contacts`
- **Status:** 🔄 A implementar

#### 4.2 Buscar Contato

```typescript
async getContact(sessionId: string, contactId: string): Promise<Contact>
```

- **Descrição:** Busca informações de um contato específico
- **Endpoint WAHA:** `GET /api/sessions/{sessionId}/contacts/{contactId}`
- **Status:** 🔄 A implementar

#### 4.3 Atualizar Contato

```typescript
async updateContact(
  sessionId: string,
  contactId: string,
  updates: ContactUpdates
): Promise<Contact>
```

- **Descrição:** Atualiza informações do contato
- **Endpoint WAHA:** `PUT /api/sessions/{sessionId}/contacts/{contactId}`
- **Status:** 🔄 A implementar

### 5. Gerenciamento de Chats

#### 5.1 Listar Chats

```typescript
async getChats(sessionId: string): Promise<Chat[]>
```

- **Descrição:** Lista conversas da sessão
- **Endpoint WAHA:** `GET /api/sessions/{sessionId}/chat`
- **Status:** 🔄 A implementar

#### 5.2 Buscar Mensagens

```typescript
async getMessages(
  sessionId: string,
  chatId: string,
  options?: MessageQueryOptions
): Promise<Message[]>
```

- **Descrição:** Busca mensagens de um chat
- **Endpoint WAHA:** `GET /api/sessions/{sessionId}/chat/{chatId}/messages`
- **Status:** 🔄 A implementar

### 6. Funcionalidades Avançadas

#### 6.1 Grupos

```typescript
async createGroup(sessionId: string, name: string, participants: string[]): Promise<Group>
async getGroups(sessionId: string): Promise<Group[]>
async addParticipants(sessionId: string, groupId: string, participants: string[]): Promise<void>
async removeParticipants(sessionId: string, groupId: string, participants: string[]): Promise<void>
```

#### 6.2 Status/Stories

```typescript
async sendStatus(sessionId: string, content: StatusContent): Promise<void>
async getStatus(sessionId: string): Promise<Status[]>
```

#### 6.3 Canais

```typescript
async getChannels(sessionId: string): Promise<Channel[]>
async sendChannelMessage(sessionId: string, channelId: string, message: any): Promise<void>
```

## 🔄 Fluxo de Integração

### 1. Inicialização

```mermaid
graph TD
    A[Backend Inicia] --> B[Criar Sessão WAHA]
    B --> C[Receber ID Interno]
    C --> D[Configurar Webhook]
    D --> E[Verificar Status]
    E --> F{Conectado?}
    F -->|Sim| G[Pronto para Uso]
    F -->|Não| H[Gerar QR Code]
    H --> I[Usuário Escaneia]
    I --> J[Status: CONNECTED]
    J --> G
```

### 2. Envio de Mensagem

```mermaid
graph TD
    A[Receber Mensagem] --> B[Processar no Backend]
    B --> C[Validar Sessão]
    C --> D[Enviar via WAHA]
    D --> E[Salvar no Banco]
    E --> F[Retornar Resposta]
```

### 3. Recebimento de Mensagem

```mermaid
graph TD
    A[WAHA Webhook] --> B[Backend Recebe]
    B --> C[Validar Dados]
    C --> D[Processar Mensagem]
    D --> E[Executar Agente]
    E --> F[Enviar Resposta]
    F --> G[Salvar no Banco]
```

## 📊 Tipos de Dados

### WahaSession

```typescript
interface WahaSession {
  name: string; // ID interno gerado pelo WAHA
  status: SessionStatus;
  config: any;
  engine: any;
  createdAt?: string;
  updatedAt?: string;
  qrCode?: string;
  error?: {
    message: string;
    code: string;
    timestamp: string;
  };
}
```

### MessageResponse

```typescript
interface MessageResponse {
  id: string;
  timestamp: string;
  status: MessageStatus;
  error?: {
    message: string;
    code: string;
  };
  metadata?: {
    fromMe: boolean;
    chatId: string;
    participant?: string;
  };
}
```

### WahaWebhookEvent

```typescript
interface WahaWebhookEvent {
  sessionId: string;
  event: WebhookEventType;
  data: any;
  timestamp: string;
}
```

## 🧪 Testes Implementados

### Scripts de Teste

- ✅ `test-waha-basic.ts` - Conectividade básica
- ✅ `test-waha-auth.ts` - Autenticação
- ✅ `test-waha-swagger.ts` - Documentação API
- ✅ `test-waha-dashboard.ts` - Dashboard
- ✅ `test-waha-session.ts` - Criação de sessões

### Resultados dos Testes

- ✅ **Conectividade:** WAHA acessível em https://waha.supersquad.app
- ✅ **Autenticação:** Funciona com `X-API-Key: admin`
- ✅ **API:** Endpoints respondendo corretamente
- ✅ **Documentação:** Swagger disponível
- ✅ **Sessões:** Criação, listagem e exclusão funcionando
- ⚠️ **IDs de Sessão:** WAHA gera IDs internos próprios

## 🔧 Configuração de Ambiente

### Variáveis de Ambiente

```bash
# WAHA Configuration
WAHA_BASE_URL=https://waha.supersquad.app
WAHA_API_KEY=admin
WAHA_WEBHOOK_URL=https://backend.supersquad.app/api/webhook/waha
```

### Configuração no Backend

```typescript
// src/config/waha.config.ts
export const wahaConfig = {
  baseUrl: process.env.WAHA_BASE_URL || 'https://waha.supersquad.app',
  apiKey: process.env.WAHA_API_KEY || 'admin',
  webhookUrl: process.env.WAHA_WEBHOOK_URL,
  timeout: 30000,
  retryAttempts: 3,
};
```

## 🚀 Próximos Passos

### 1. Implementação do Serviço

- [x] ✅ Documentação completa da integração
- [x] ✅ Tipos TypeScript criados
- [x] ✅ Testes de conectividade e sessões
- [ ] 🔄 Criar `WahaService` com todas as funções principais
- [ ] 🔄 Implementar tratamento de erros e retry
- [ ] 🔄 Adicionar logs coloridos e emojis
- [ ] 🔄 Implementar cache para sessões

### 2. Integração com Webhook

- [ ] 🔄 Criar endpoint para receber webhooks do WAHA
- [ ] 🔄 Integrar com sistema de agentes existente
- [ ] 🔄 Implementar processamento de mensagens bidirecional

### 3. Testes e Validação

- [ ] 🔄 Testes unitários para todas as funções
- [ ] 🔄 Testes de integração com WAHA real
- [ ] 🔄 Testes de cenários de erro

### 4. Documentação e Monitoramento

- [x] ✅ Documentação da API
- [ ] 🔄 Monitoramento de status das sessões
- [ ] 🔄 Métricas de performance

## 📚 Referências

- [Documentação WAHA](https://waha.devlike.pro/docs/how-to/install/)
- [API Endpoints](https://waha.supersquad.app/)
- [Swagger Documentation](https://waha.supersquad.app/)

---

**Status da Integração:** ✅ Conectividade e Sessões Confirmadas  
**Próxima Ação:** Implementar WahaService com funções principais
