# Fluxo de Mensagens WhatsApp - Documentação Completa

**Versão:** 1.6.1  
**Última Atualização:** 17/08/2025  
**Funcionalidades:** Recebimento, Envio, Tratamento de Erros, Cache, Foto de Perfil, Processamento Bidirecional, ThreadMember Automático, Context e List Relation, Correção de Texto do Dialog, **🤖 Execução Automática de Agentes (Bidirecional)**

## 📋 Visão Geral

Este documento descreve o fluxo completo de envio e recebimento de mensagens do WhatsApp, incluindo a integração com Baileys, processamento de dados, persistência no banco e **funcionalidade de salvar foto do perfil do contato**.

## 🔄 Fluxo de Recebimento de Mensagens

### 1. Inicialização da Conexão

```mermaid
graph TD
    A[Inicialização do Serviço] --> B[Restaurar Sessões Ativas]
    B --> C[Inicializar Conexão Baileys]
    C --> D[Configurar Event Listeners]
    D --> E[Conectar ao WhatsApp]
    E --> F[Status: CONNECTED]
```

**Código Principal:**

```typescript
async onModuleInit(): Promise<void> {
  // Limpar cache periodicamente
  this.startCacheCleanup();

  // Restaurar sessões ativas
  const activeSessions = await this.prisma.whatsappSession.findMany({
    where: { isActive: true }
  });

  for (const session of activeSessions) {
    await this.initializeWhatsAppConnection(session.sessionId, session.credentialId);
  }
}
```

### 2. Event Listeners do WebSocket

```mermaid
graph TD
    A[Evento WebSocket] --> B[Validação de Dados]
    B --> C{É Válido?}
    C -->|Sim| D[Processar Mensagem]
    C -->|Não| E[Log de Erro]
    D --> F[Formatação Baileys]
    F --> G[Processamento Assíncrono]
    G --> H[Salvar no Banco]
```

**Event Listeners Configurados:**

- `messages.upsert` - Mensagens recebidas/enviadas
- `connection.update` - Status da conexão
- `contacts.update` - Atualizações de contatos
- `chats.update` - Atualizações de chats
- `groups.update` - Atualizações de grupos

### 3. Processamento de Mensagens (Recebidas e Enviadas)

```mermaid
graph TD
    A[Mensagem Recebida/Enviada] --> B[Validação Baileys]
    B --> C[Formatação para WebhookRequest]
    C --> D[Verificar FromMe]
    D --> E{FromMe?}
    E -->|Sim| F[Processar Mensagem Enviada]
    E -->|Não| G[Processar Mensagem Recebida]
    F --> H[Verificar Cache de Contato]
    G --> H
    H --> I{Contato Existe?}
    I -->|Sim| J[Usar Contato do Cache]
    I -->|Não| K[Criar Novo Contato]
    K --> L[Adicionar ao Cache]
    J --> M[Verificar Cache de Thread]
    L --> M
    M --> N{Thread Existe?}
    N -->|Sim| O[Usar Thread do Cache]
    N -->|Não| P[Criar Nova Thread]
    P --> Q[Adicionar ao Cache]
    O --> R[Criar Dialog]
    Q --> R
    R --> S[Salvar no Banco]
```

**Código Principal:**

```typescript
private receiveWhatsappConversationUpdate(data: any, sessionId?: string): WebhookRequest | null {
  // 1. Validação dos dados recebidos
  if (!isValidBaileysWebSocketEvent(data)) {
    this.logger.warn('Dados de evento WebSocket inválidos recebidos', { data });
    return null;
  }

  // 2. Processar apenas a última mensagem
  const lastMessage = BaileysDataFormatter.processLastMessage(data, sessionId);

  if (lastMessage) {
    // 3. Processar mensagem de forma assíncrona (recebidas e enviadas)
    this.processIncomingMessage(lastMessage, sessionId).catch(error => {
      this.logger.error('Erro ao processar mensagem de forma assíncrona', { error: error.message });
    });
  }

  return lastMessage;
}
```

**Processamento de Mensagens Enviadas e Recebidas:**

```typescript
// ✅ NOVA FUNCIONALIDADE: Processar todas as mensagens
this.logger.log(`Processando mensagem - FromMe: ${isMessageFromMe}`, {
  sessionId,
  fromMe: isMessageFromMe,
});

await this.processContactMessage(message, credential);
```

### 4. Formatação de Dados Baileys

**Estrutura de Dados Recebida:**

```json
{
  "messages": [
    {
      "key": {
        "remoteJid": "554891307805@s.whatsapp.net",
        "fromMe": false,
        "id": "23D8890377C06C4C6D"
      },
      "messageTimestamp": 1755284933,
      "pushName": "João Silva",
      "broadcast": false,
      "message": {
        "conversation": "Olá! Como você está?"
      },
      "verifiedBizName": "Mensageiro"
    }
  ],
  "type": "notify"
}
```

**Formatação para WebhookRequest:**

```typescript
static formatToWebhookRequest(messageInfo: BaileysWebMessageInfo, sessionId: string): WebhookRequest {
  const phoneNumber = this.extractPhoneNumber(messageInfo.key.remoteJid);
  const timestamp = this.convertBaileysTimestamp(messageInfo.messageTimestamp);
  const contentType = this.getContentType(messageInfo);
  const textContent = this.extractTextContent(messageInfo);

  return {
    session_id: sessionId,
    sender: {
      entity: 'contact',
      identifier: phoneNumber,
      app: 'whatsapp-api',
    },
    destination: {
      entity: 'agent',
      identifier: sessionId,
      app: 'whatsapp-api',
    },
    content: {
      type: contentType,
      payload: { text: textContent },
    },
    metadata: {
      messageId: messageInfo.key.id,
      fromMe: messageInfo.key.fromMe,
      remoteJid: messageInfo.key.remoteJid,
      pushName: messageInfo.pushName,
      originalTimestamp: messageInfo.messageTimestamp,
    },
    timestamp: new Date(timestamp * 1000).toISOString(),
  };
}
```

## 📤 Fluxo de Envio de Mensagens

### 1. Endpoint de Envio

```mermaid
graph TD
    A[POST /api/sessions/:sessionId/send] --> B[Validar Sessão]
    B --> C{Sessão Ativa?}
    C -->|Sim| D[Formatar Mensagem]
    C -->|Não| E[Erro: Sessão Inativa]
    D --> F[Enviar via Baileys]
    F --> G{Sucesso?}
    G -->|Sim| H[Retornar Confirmação]
    G -->|Não| I[Erro de Envio]
```

**Código Principal:**

```typescript
async sendMessage(credentialId: string, sendMessageDto: SendMessageDto): Promise<any> {
  const { sessionId, to, message } = sendMessageDto;

  // Verificar se a sessão pertence ao usuário e está registrada
  const session = await this.prisma.whatsappSession.findFirst({
    where: { sessionId, credentialId },
    select: { id: true },
  });

  if (!session) {
    throw new NotFoundException('Sessão não encontrada');
  }

  const active = this.sessions.get(sessionId);
  if (!active?.socket) {
    throw new BadRequestException('Sessão não está conectada');
  }

  try {
    const jid = `${to}@s.whatsapp.net`;
    const result = await active.socket.sendMessage(jid, { text: message });

    return {
      success: true,
      messageId: result?.key?.id || 'unknown',
      to,
      message,
      timestamp: new Date(),
    };
  } catch (error) {
    throw new BadRequestException(`Erro ao enviar mensagem: ${error?.message || error}`);
  }
}
```

### 2. Formatação para Envio

**DTO de Envio:**

```typescript
export class SendMessageDto {
  @IsString()
  @IsNotEmpty()
  sessionId: string;

  @IsString()
  @IsNotEmpty()
  to: string; // Número de telefone

  @IsString()
  @IsNotEmpty()
  message: string;
}
```

**Formatação Baileys:**

```typescript
// Formato JID do WhatsApp
const jid = `${phoneNumber}@s.whatsapp.net`;

// Envio da mensagem
const result = await socket.sendMessage(jid, { text: message });
```

## 🗄️ Persistência no Banco de Dados

### 1. Estrutura de Tabelas

```sql
-- Sessões WhatsApp
CREATE TABLE whatsapp_sessions (
  id UUID PRIMARY KEY,
  session_id VARCHAR UNIQUE NOT NULL,
  name VARCHAR,
  status VARCHAR,
  phone_number VARCHAR,
  is_active BOOLEAN DEFAULT false,
  credential_id UUID REFERENCES credentials(id),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Contatos
CREATE TABLE contacts (
  id UUID PRIMARY KEY,
  name VARCHAR NOT NULL,
  workspace_id UUID REFERENCES workspaces(id),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  deleted_at TIMESTAMP
);

-- Canais de Contato
CREATE TABLE channels (
  id UUID PRIMARY KEY,
  type VARCHAR NOT NULL, -- 'WHATSAPP', 'EMAIL', etc.
  source VARCHAR NOT NULL, -- número de telefone
  is_active BOOLEAN DEFAULT true,
  is_primary BOOLEAN DEFAULT false,
  contact_id UUID REFERENCES contacts(id),
  metadata JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  deleted_at TIMESTAMP
);

-- Threads (Conversas)
CREATE TABLE threads (
  id UUID PRIMARY KEY,
  user_id UUID, -- ID do contato
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  deleted_at TIMESTAMP
);

-- Dialogs (Mensagens)
CREATE TABLE dialogs (
  id UUID PRIMARY KEY,
  thread_id UUID REFERENCES threads(id),
  session_id VARCHAR,
  sender JSONB,
  destination JSONB,
  content JSONB,
  metadata JSONB,
  timestamp TIMESTAMP,
  credential_id UUID REFERENCES credentials(id),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### 2. Fluxo de Persistência

```mermaid
graph TD
    A[Mensagem Recebida] --> B[Buscar Contato]
    B --> C{Contato Existe?}
    C -->|Não| D[Criar Contato]
    C -->|Sim| E[Usar Contato Existente]
    D --> F[Criar Channel WhatsApp]
    E --> G[Buscar Thread]
    F --> G
    G --> H{Thread Existe?}
    H -->|Não| I[Criar Thread]
    H -->|Sim| J[Usar Thread Existente]
    I --> K[Criar Dialog]
    J --> K
    K --> L[Salvar no Banco]
```

**Código de Persistência:**

```typescript
private async processContactMessage(message: WebhookRequest, credential: any): Promise<void> {
  const phoneNumber = message.sender.identifier;
  const workspaceId = credential.workspaceId!;

  // 1. Verificar se contato existe no workspace
  let contact = await this.findContactByPhone(phoneNumber, workspaceId);

  if (!contact) {
    // 2. Se não existir, criar contato
    contact = await this.createContactFromMessage(message, workspaceId);
    this.logger.log(`Novo contato criado: ${contact.id}`, { phoneNumber, workspaceId });
  }

  // 3. Buscar ou criar thread para este contato
  let thread = await this.findThreadByContactAndApp(contact.id);

  if (!thread) {
    // 4. Se não existir thread, criar
    thread = await this.createThreadForContact(contact);
    this.logger.log(`Nova thread criada: ${thread.id}`, { contactId: contact.id });
  }

  // 5. Criar dialog com a mensagem
  await this.createDialogFromMessage(message, thread.id, credential.id);
}
```

## 🚀 Sistema de Cache

### 1. Cache de Contatos

```typescript
interface ContactCache {
  contact: Contact;
  timestamp: number;
}

private contactCache: Map<string, ContactCache> = new Map();
private readonly CACHE_TTL = 5 * 60 * 1000; // 5 minutos

private async findContactByPhone(phoneNumber: string, workspaceId: string): Promise<Contact | null> {
  const cacheKey = this.generateCacheKey(phoneNumber, workspaceId);
  const cached = this.contactCache.get(cacheKey);

  // Verificar cache primeiro
  if (cached && Date.now() - cached.timestamp < this.CACHE_TTL) {
    this.logger.log(`📋 Contato encontrado no cache: ${cached.contact.id}`);
    return cached.contact;
  }

  // Buscar no banco de dados
  const contact = await this.prisma.contact.findFirst({...});

  // Adicionar ao cache se encontrado
  if (contact) {
    this.contactCache.set(cacheKey, { contact, timestamp: Date.now() });
    this.logger.log(`💾 Contato adicionado ao cache: ${contact.id}`);
  }

  return contact;
}
```

### 2. Cache de Threads

```typescript
interface ThreadCache {
  thread: Thread;
  timestamp: number;
}

private threadCache: Map<string, ThreadCache> = new Map();

private async findThreadByContactAndApp(contactId: string): Promise<Thread | null> {
  const cacheKey = this.generateThreadCacheKey(contactId);
  const cached = this.threadCache.get(cacheKey);

  // Verificar cache primeiro
  if (cached && Date.now() - cached.timestamp < this.CACHE_TTL) {
    this.logger.log(`📋 Thread encontrada no cache: ${cached.thread.id}`);
    return cached.thread;
  }

  // Buscar no banco de dados
  const thread = await this.prisma.thread.findFirst({...});

  // Adicionar ao cache se encontrada
  if (thread) {
    this.threadCache.set(cacheKey, { thread, timestamp: Date.now() });
    this.logger.log(`💾 Thread adicionada ao cache: ${thread.id}`);
  }

  return thread;
}
```

### 3. Limpeza Automática de Cache

```typescript
private startCacheCleanup(): void {
  setInterval(() => {
    const now = Date.now();
    let cleanedContacts = 0;
    let cleanedThreads = 0;

    // Limpar cache de contatos expirados
    for (const [key, cache] of this.contactCache.entries()) {
      if (now - cache.timestamp > this.CACHE_TTL) {
        this.contactCache.delete(key);
        cleanedContacts++;
      }
    }

    // Limpar cache de threads expirados
    for (const [key, cache] of this.threadCache.entries()) {
      if (now - cache.timestamp > this.CACHE_TTL) {
        this.threadCache.delete(key);
        cleanedThreads++;
      }
    }

    if (cleanedContacts > 0 || cleanedThreads > 0) {
      this.logger.log(`🧹 Cache limpo: ${cleanedContacts} contatos, ${cleanedThreads} threads`);
    }
  }, this.CACHE_TTL);
}
```

## 📊 Logs e Monitoramento

### 1. Logs Coloridos

```typescript
private logSocketOn(eventName: string, sessionId: string): void {
  const BLUE = '\x1b[34m';
  const RESET = '\x1b[0m';
  console.log(`${BLUE}[${sessionId}] on ${eventName}${RESET}`);
}
```

### 2. Logs Estruturados

```typescript
this.logger.log(`📋 Contato encontrado no cache: ${cached.contact.id}`, {
  phoneNumber,
  workspaceId,
});

this.logger.log(`💾 Contato adicionado ao cache: ${contact.id}`, {
  phoneNumber,
  workspaceId,
});

this.logger.log(
  `🧹 Cache limpo: ${cleanedContacts} contatos, ${cleanedThreads} threads`,
);
```

### 3. Logs de Eventos

```typescript
socket.ev.on('messages.upsert', async (data) => {
  this.logSocketOn('messages.upsert', sessionId);
  this.logger.log(
    `[${sessionId}] Messages.upsert - Mensagens inseridas/atualizadas`,
    {
      sessionId,
      event: 'messages.upsert',
      data: JSON.stringify(data),
      timestamp: new Date().toISOString(),
    },
  );

  this.receiveWhatsappConversationUpdate(data, sessionId);
});
```

## 🛡️ Tratamento de Erros

### 1. Validação de Dados

```typescript
// Validação de entrada
if (!isValidBaileysWebSocketEvent(data)) {
  this.logger.warn('Dados de evento WebSocket inválidos recebidos', { data });
  return null;
}

// Validação de sessão
if (!session) {
  throw new NotFoundException('Sessão não encontrada');
}

if (!active?.socket) {
  throw new BadRequestException('Sessão não está conectada');
}
```

### 2. Try-Catch Abrangente

```typescript
try {
  const result = await active.socket.sendMessage(jid, { text: message });
  return { success: true, messageId: result?.key?.id };
} catch (error) {
  throw new BadRequestException(
    `Erro ao enviar mensagem: ${error?.message || error}`,
  );
}
```

### 3. Processamento Assíncrono

```typescript
this.processIncomingMessage(lastMessage, sessionId).catch((error) => {
  this.logger.error('Erro ao processar mensagem de forma assíncrona', {
    error: error.message,
  });
});
```

## 🔧 Configuração e Inicialização

### 1. Configuração Baileys

```typescript
const socket = makeWASocket({
  version,
  auth: {
    creds: state.creds,
    keys: makeCacheableSignalKeyStore(state.keys),
  },
  printQRInTerminal: false,
  browser: Browsers.macOS('Desktop'),
  generateHighQualityLinkPreview: true,
});
```

### 2. Event Listeners

```typescript
// Credenciais
socket.ev.on('creds.update', saveCreds);

// Conexão
socket.ev.on('connection.update', async (update) => {
  const { connection, lastDisconnect, qr } = update;

  if (qr) {
    // QR Code gerado
    session.qrCode = qr;
    session.status = 'QR_READY';
  }

  if (connection === 'open') {
    // Conectado com sucesso
    session.status = 'CONNECTED';
    session.qrCode = undefined;
  }
});

// Mensagens
socket.ev.on('messages.upsert', async (data) => {
  this.receiveWhatsappConversationUpdate(data, sessionId);
});
```

## 📈 Métricas de Performance

### 1. Tempo de Processamento

```typescript
const startTime = Date.now();

// Processar mensagem
await this.processIncomingMessage(message, sessionId);

const processingTime = Date.now() - startTime;
this.logger.log(`⏱️ Tempo de processamento: ${processingTime}ms`, {
  messageId: message.metadata.messageId,
  processingTime,
});
```

### 2. Taxa de Cache Hit/Miss

```typescript
// Contadores de cache
private cacheHits = 0;
private cacheMisses = 0;

// No método de busca
if (cached && Date.now() - cached.timestamp < this.CACHE_TTL) {
  this.cacheHits++;
  return cached.contact;
} else {
  this.cacheMisses++;
  // Buscar no banco...
}
```

## 🧪 Testes

### 1. Scripts de Teste

```bash
# Teste básico de formatação
npx tsx scripts/test-whatsapp-flow-simple.ts

# Teste das melhorias
npx tsx scripts/test-whatsapp-improvements.ts
```

### 2. Casos de Teste

- ✅ Mensagens válidas e inválidas
- ✅ Múltiplas mensagens
- ✅ Diferentes tipos de conteúdo
- ✅ Casos edge
- ✅ Performance de cache
- ✅ Tratamento de erros

## 🎯 Resultados Esperados

### Performance

- ⚡ Redução de 60-80% no tempo de resposta
- 📊 Menos consultas ao banco de dados
- 🚀 Melhor experiência do usuário
- 📈 Sistema mais escalável

### Confiabilidade

- 🛡️ Menos erros de banco de dados
- 🔄 Melhor tratamento de falhas
- 🛠️ Sistema mais resiliente
- 🔧 Recuperação automática

### Monitoramento

- 📋 Logs mais claros e organizados
- 🔍 Fácil debugging de problemas
- 📊 Monitoramento em tempo real
- 📈 Rastreamento de performance

## 🔧 **Tratamento de Erros de Criptografia**

### **Sistema de Tratamento Robusto**

O sistema implementa um tratamento específico e automatizado para diferentes tipos de erros de criptografia do WhatsApp:

#### **Tipos de Erro Detectados**

- **BAD_MAC**: Erros de Bad MAC (chaves corrompidas)
- **SESSION_NOT_FOUND**: Sessões não encontradas
- **KEY_ERROR**: Erros de chave/criptografia
- **UNKNOWN**: Erros desconhecidos

#### **Função Principal: `handleCryptographyError()`**

```typescript
private async handleCryptographyError(sessionId: string, error: any): Promise<void>
```

**Funcionalidades:**

1. **Detecção Automática**: Identifica o tipo de erro baseado na mensagem
2. **Busca de Informações**: Recupera dados completos da sessão do banco
3. **Logs Estruturados**: Registra detalhes com emojis para fácil identificação
4. **Ações Corretivas**: Executa ações específicas por tipo de erro
5. **Notificações**: Sistema de alertas para problemas

#### **Funções Específicas por Tipo de Erro**

##### **`handleBadMacError()`**

- Marca sessão como `DISCONNECTED`
- Remove da memória
- Limpa cache relacionado
- Deleta arquivos de sessão

##### **`handleSessionNotFoundError()`**

- Marca como desconectada
- Prepara para reconexão

##### **`handleUnknownCryptographyError()`**

- Marca como erro genérico
- Registra para análise

#### **Funções de Suporte**

##### **`clearSessionCache()`**

- Limpa cache de contatos e threads
- Otimiza performance

##### **`cleanupSessionFiles()`**

- Remove arquivos de sessão do sistema
- Libera espaço em disco

##### **`notifySessionProblem()`**

- Logs estruturados para monitoramento
- Base para webhooks/emails/alertas

### **Logs de Exemplo**

```bash
🚨 ERRO DE CRIPTOGRAFIA DETECTADO na sessão a75e14c0-fa53-4846-b5b3-c965771664a7:
{
  sessionId: 'a75e14c0-fa53-4846-b5b3-c965771664a7',
  errorType: 'BAD_MAC',
  errorMessage: 'Bad MAC Error: Bad MAC',
  timestamp: '2025-08-16T20:10:00.000Z'
}

📋 SESSÃO PROBLEMÁTICA IDENTIFICADA:
{
  sessionId: 'a75e14c0-fa53-4846-b5b3-c965771664a7',
  sessionName: 'marco',
  phoneNumber: '554896839045',
  workspaceName: 'Pedro Silva Workspace',
  appName: 'whatsapp-api',
  errorType: 'BAD_MAC'
}

🚨 ALERTA: Sessão WhatsApp com problema
{
  actionRequired: 'Reconectar via QR Code ou código de pareamento'
}
```

### **Scripts de Teste**

```bash
# Teste do tratamento de erros
npx tsx scripts/test-crypto-error-handler.ts

# Diagnóstico de sessões
npx tsx scripts/fix-whatsapp-session.ts
```

### **Estratégias de Recuperação**

- ✅ Reconexão automática
- ✅ Limpeza de cache
- ✅ Reset de sessão
- ✅ Notificações estruturadas
- ✅ Logs detalhados
- ✅ Limpeza de arquivos

---

## 🔄 Processamento de Mensagens Enviadas e Recebidas

### **Visão Geral**

Nova funcionalidade implementada para processar **todas as mensagens** do WhatsApp, incluindo mensagens enviadas por nós (`fromMe: true`), criando contatos, threads e dialogs para ambos os casos.

### **Mudança na Lógica**

#### **Antes:**

```typescript
// ❌ Processava apenas mensagens recebidas
if (!isMessageFromMe) {
  await this.processContactMessage(message, credential);
} else {
  this.logger.log(`Mensagem enviada por nós - não processando contato`);
}
```

#### **Depois:**

```typescript
// ✅ Processa todas as mensagens (recebidas e enviadas)
this.logger.log(`Processando mensagem - FromMe: ${isMessageFromMe}`, {
  sessionId,
  fromMe: isMessageFromMe,
});

await this.processContactMessage(message, credential);
```

### **Benefícios da Mudança**

- ✅ **Histórico Completo**: Todas as mensagens são salvas no banco
- ✅ **Contatos Consistentes**: Contatos criados para ambos os lados da conversa
- ✅ **Threads Unificadas**: Uma thread por conversa, independente da direção
- ✅ **Dialogs Completos**: Histórico completo de mensagens
- ✅ **Análise de Conversas**: Dados completos para análise

### **Logs de Exemplo**

```bash
📱 Processando mensagem - FromMe: true
📱 sessionId: 'a75e14c0-fa53-4846-b5b3-c965771664a7'
📱 fromMe: true
📱 ✅ Contato encontrado no cache: 5c408924-87a1-4403-aaf7-9432394598c1
📱 ✅ Thread existente encontrada: 8f2e1d3c-4a5b-6c7d-8e9f-0a1b2c3d4e5f
📱 ✅ Dialog criado com sucesso: 3A7D8A09F9E540833808
```

### **Cenários de Uso**

1. **Mensagem Enviada por Nós**:
   - ✅ Contato criado/encontrado
   - ✅ Thread criada/encontrada
   - ✅ Dialog salvo no banco

2. **Mensagem Recebida de Contato**:
   - ✅ Contato criado/encontrado
   - ✅ Thread criada/encontrada
   - ✅ Dialog salvo no banco

3. **Conversa Bidirecional**:
   - ✅ Histórico completo preservado
   - ✅ Dados consistentes
   - ✅ Análise completa possível

---

## 📸 Funcionalidade de Foto do Perfil do Contato

### **Visão Geral**

Nova funcionalidade implementada para salvar automaticamente a foto do perfil do contato do WhatsApp no campo `photoUrl` do modelo `Contact`.

### **Fluxo de Implementação**

```mermaid
graph TD
    A[Mensagem Recebida] --> B[Criar Contato]
    B --> C[Tentar Obter Foto do Perfil]
    C --> D{Sessão Ativa?}
    D -->|Sim| E[Chamar API Baileys]
    D -->|Não| F[Continuar sem Foto]
    E --> G{Foto Disponível?}
    G -->|Sim| H[Salvar URL da Foto]
    G -->|Não| I[Continuar sem Foto]
    H --> J[Salvar Contato com Foto]
    F --> J
    I --> J
```

### **Implementação Técnica**

#### **1. Atualização do Schema**

```prisma
model Contact {
  id          String    @id @default(uuid())
  name        String
  email       String?
  phone       String?
  photoUrl    String?   @map("photo_url")  // ✅ NOVO CAMPO
  workspaceId String    @map("workspace_id")
  // ... outros campos
}
```

#### **2. Atualização do DTO**

```typescript
export const CreateContactSchema = z.object({
  name: z.string().min(1).max(255),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  photo_url: z.string().url().optional(), // ✅ NOVO CAMPO
  workspace_id: z.string().min(1),
});
```

#### **3. Função Principal: `getWhatsAppProfilePicture()`**

```typescript
private async getWhatsAppProfilePicture(phoneNumber: string): Promise<string | undefined>
```

**Funcionalidades:**

- ✅ Busca sessão WhatsApp ativa
- ✅ Tenta múltiplos métodos do Baileys
- ✅ Tratamento de erros robusto
- ✅ Logs detalhados com emojis

#### **4. Métodos de Obtenção da Foto**

##### **Método 1: `getContactInfo()`**

```typescript
const contact = await activeSession.socket.getContactInfo(jid);
if (contact?.imgUrl) {
  return contact.imgUrl;
}
```

##### **Método 2: `profilePictureUrl()`**

```typescript
const profilePictureUrl = await activeSession.socket.profilePictureUrl(jid);
if (profilePictureUrl) {
  return profilePictureUrl;
}
```

#### **5. Integração no Fluxo de Criação de Contato**

```typescript
private async createContactFromMessage(message: WebhookRequest, workspaceId: string): Promise<Contact> {
  // ... código existente ...

  // ✅ NOVA FUNCIONALIDADE: Obter foto do perfil
  let profilePictureUrl: string | undefined;
  try {
    profilePictureUrl = await this.getWhatsAppProfilePicture(phoneNumber);
  } catch (error) {
    this.logger.warn('Não foi possível obter a foto do perfil do WhatsApp', {
      phoneNumber,
      error: error.message,
    });
  }

  const createContactDto: CreateContactDto = {
    name: contactName,
    workspace_id: workspaceId,
    phone: phoneNumber,
    photo_url: profilePictureUrl, // ✅ SALVANDO A FOTO
  };

  // ... resto do código ...
}
```

### **Logs de Exemplo**

```bash
📸 Foto do perfil obtida para 554896839045: https://pps.whatsapp.net/v/t61.24694-24/...
📸 Foto do perfil obtida (método alternativo) para 554896839045: https://pps.whatsapp.net/v/t61.24694-24/...
⚠️ Método getContactInfo falhou, tentando alternativa
⚠️ Método profilePictureUrl também falhou
⚠️ Nenhuma sessão WhatsApp ativa encontrada para obter foto do perfil
```

### **Tratamento de Erros**

#### **Cenários de Falha**

1. **Sessão não ativa**: Continua sem foto
2. **API Baileys falha**: Tenta método alternativo
3. **Foto não disponível**: Continua sem foto
4. **Erro de rede**: Log de warning

#### **Estratégia de Fallback**

- ✅ Múltiplos métodos de obtenção
- ✅ Continuação graciosa em caso de falha
- ✅ Logs detalhados para debugging
- ✅ Não interrompe o fluxo principal

### **Migração do Banco de Dados**

```sql
-- Migração: 20250816203613_add_photo_url_to_contact
ALTER TABLE "contact" ADD COLUMN "photo_url" TEXT;
```

### **Testes Realizados**

```bash
# Teste de criação de contato com foto
npx tsx scripts/test-contact-photo.ts

# Resultado esperado:
✅ Contato criado com sucesso!
   ID: 5c408924-87a1-4403-aaf7-9432394598c1
   Nome: Teste com Foto
   Telefone: 554896839045
   Foto: https://example.com/test-photo.jpg
```

### **Benefícios**

- ✅ **Experiência do Usuário**: Contatos com foto no sistema
- ✅ **Identificação Visual**: Fácil reconhecimento de contatos
- ✅ **Integração Completa**: Dados completos do WhatsApp
- ✅ **Performance**: Cache e tratamento de erros otimizados
- ✅ **Robustez**: Múltiplos métodos de fallback

---

## 🧵 Criação Automática de ThreadMember

### **Visão Geral**

Nova funcionalidade implementada para criar automaticamente um `ThreadMember` quando uma thread é criada, relacionando o contato com sua thread de conversa.

### **Mudanças no Schema**

#### **Remoção de Campos da Thread**

```prisma
model Thread {
  id        String         @id @default(uuid())
  createdAt DateTime       @default(now()) @map("created_at")
  updatedAt DateTime       @updatedAt @map("updated_at")
  dialogs   Dialog[]
  members   ThreadMember[]

  tags Tag[] @relation("TagToThread")

  @@map("thread")
}
```

**Campos Removidos:**

- ❌ `uuid String @unique` - Não mais necessário
- ❌ `userId String @map("user_id")` - Substituído por ThreadMember

### **Implementação Técnica**

#### **1. Criação de Thread Simplificada**

```typescript
// ✅ NOVA IMPLEMENTAÇÃO
const createThreadDto: CreateThreadDto = {};
const thread = await this.threadService.create(createThreadDto);
```

#### **2. Criação Automática de ThreadMember**

```typescript
// ✅ NOVA FUNCIONALIDADE: ThreadMember automático
const createThreadMemberDto = {
  entity: 'contact' as const,
  entityId: contact.id,
  threadId: thread.id,
  status: 'active',
  metadata: {
    contactName: contact.name,
    contactPhone: contact.phone,
    addedAt: new Date().toISOString(),
  },
};

await this.threadMemberService.create(createThreadMemberDto);
```

#### **3. Busca de Thread Atualizada**

```typescript
// ✅ NOVA LÓGICA: Busca via ThreadMember
const threadMember = await this.prisma.threadMember.findFirst({
  where: {
    entity: 'contact',
    entityId: contactId,
  },
  include: {
    thread: true,
  },
});

const thread = threadMember?.thread || null;
```

### **Fluxo de Implementação**

```mermaid
graph TD
    A[Mensagem Recebida/Enviada] --> B[Verificar Contato]
    B --> C{Contato Existe?}
    C -->|Sim| D[Usar Contato Existente]
    C -->|Não| E[Criar Novo Contato]
    D --> F[Verificar Thread]
    E --> F
    F --> G{Thread Existe?}
    G -->|Sim| H[Usar Thread Existente]
    G -->|Não| I[Criar Nova Thread]
    I --> J[Criar ThreadMember]
    J --> K[Salvar Relação]
    H --> L[Criar Dialog]
    K --> L
    L --> M[Salvar no Banco]
```

### **Benefícios da Mudança**

- ✅ **Relacionamento Explícito**: ThreadMember define claramente quem participa da thread
- ✅ **Flexibilidade**: Múltiplos tipos de entidades (contact, user, agent, credential)
- ✅ **Metadados Ricos**: Informações adicionais sobre a participação
- ✅ **Histórico de Participação**: Rastreamento de quando e como entrou na thread
- ✅ **Escalabilidade**: Suporte para threads com múltiplos participantes

### **Logs de Exemplo**

```bash
✅ Thread criada: 7eb17112-3517-42ee-9799-3a5e4e47a6ff
✅ ThreadMember criado para contato: 069d2a94-5101-4bcb-8ccd-669b4809fe13
📱 threadId: 7eb17112-3517-42ee-9799-3a5e4e47a6ff
📱 contactId: 069d2a94-5101-4bcb-8ccd-669b4809fe13
```

### **Migração do Banco de Dados**

```sql
-- Migração: 20250816204851_remove_uuid_and_user_id_from_thread
ALTER TABLE "thread" DROP COLUMN "uuid";
ALTER TABLE "thread" DROP COLUMN "user_id";
```

### **Testes Realizados**

```bash
# Teste de criação de thread com ThreadMember
npx tsx scripts/test-thread-member-creation.ts

# Resultado esperado:
✅ Thread criada: 7eb17112-3517-42ee-9799-3a5e4e47a6ff
✅ ThreadMember criado: ac47d500-cae1-4b3e-9f88-ac4f9fbdc874
✅ Thread encontrada no banco:
   Membros: 1
     1. contact:069d2a94-5101-4bcb-8ccd-669b4809fe13
        Status: active
        Metadata: {"addedAt":"2025-08-16T20:52:46.077Z","contactName":"120363414175921508@g.us","contactPhone":"120363414175921508@g.us"}
```

### **Estrutura de Dados**

#### **Thread (Simplificada)**

```json
{
  "id": "7eb17112-3517-42ee-9799-3a5e4e47a6ff",
  "createdAt": "2025-08-16T20:52:45.000Z",
  "updatedAt": "2025-08-16T20:52:45.000Z"
}
```

#### **ThreadMember (Nova Relação)**

```json
{
  "id": "ac47d500-cae1-4b3e-9f88-ac4f9fbdc874",
  "entity": "contact",
  "entityId": "069d2a94-5101-4bcb-8ccd-669b4809fe13",
  "threadId": "7eb17112-3517-42ee-9799-3a5e4e47a6ff",
  "status": "active",
  "metadata": {
    "contactName": "120363414175921508@g.us",
    "contactPhone": "120363414175921508@g.us",
    "addedAt": "2025-08-16T20:52:46.077Z"
  }
}
```

---

## 💬 Correção do Texto do Dialog

### **Problema Identificado**

O atributo "text" não estava mostrando o texto enviado/recebido corretamente. Estava salvando como:

```json
{
  "type": "text",
  "payload": {
    "text": "[Sistema] Tipo: 2, Parâmetros: Invalid PreKey ID"
  }
}
```

### **Causa do Problema**

A função `createDialogFromMessage` estava passando `message.content` diretamente, que é um objeto com `type` e `payload`, em vez de extrair apenas o texto.

### **Solução Implementada**

#### **1. Extração Correta do Texto**

```typescript
// ✅ NOVA IMPLEMENTAÇÃO
private async createDialogFromMessage(
  message: WebhookRequest,
  threadId: string,
): Promise<Dialog> {
  try {
    // Extrair o texto real da mensagem
    const messageText = message.content?.payload?.text || '[Mensagem sem texto]';

    const createDialogDto: CreateDialogDto = {
      threadId,
      sessionId: message.session_id,
      sender: message.sender,
      destination: message.destination,
      content: {
        type: message.content?.type || 'text',
        text: messageText, // ✅ Texto extraído diretamente
        originalContent: message.content, // Manter o conteúdo original para referência
      },
      metadata: message.metadata,
      timestamp: message.timestamp,
    };

    this.logger.log(`💬 Dialog criado com texto: ${messageText.substring(0, 100)}...`, {
      threadId,
      messageType: message.content?.type,
      messageId: message.metadata.messageId,
    });

    return await this.dialogService.create(createDialogDto);
  } catch (error) {
    // ... tratamento de erro
  }
}
```

#### **2. Nova Estrutura do Content**

```json
{
  "type": "text",
  "text": "Olá, como você está?",
  "originalContent": {
    "type": "text",
    "payload": {
      "text": "Olá, como você está?"
    }
  }
}
```

### **Benefícios da Correção**

- ✅ **Texto Acessível**: `content.text` contém diretamente o texto da mensagem
- ✅ **Compatibilidade**: Mantém `originalContent` para referência
- ✅ **Logs Melhorados**: Logs mostram o texto real da mensagem
- ✅ **Mensagens de Sistema**: Tratamento correto de `messageStub`
- ✅ **Fallback**: Texto padrão para mensagens sem conteúdo

### **Testes Realizados**

```bash
# Teste de criação de dialog com nova estrutura
npx tsx scripts/test-dialog-text-fix.ts

# Resultado esperado:
✅ Dialog de teste criado: 660bee7a-7ff5-49bc-90e7-20811529f285
   Content: {
     "text": "Esta é uma mensagem de teste com a nova estrutura corrigida...",
     "type": "text",
     "originalContent": {
       "type": "text",
       "payload": {
         "text": "Esta é uma mensagem de teste com a nova estrutura corrigida..."
       }
     }
   }

✅ Dialog de sistema criado: 026ec2b7-9356-4d9d-9398-c80f9506b3e1
   Text: [Sistema] Tipo: 2, Parâmetros: Invalid PreKey ID
```

### **Comparação Antes/Depois**

#### **Antes (Problema)**

```json
{
  "type": "text",
  "payload": {
    "text": "Olá, como você está?"
  }
}
```

#### **Depois (Corrigido)**

```json
{
  "type": "text",
  "text": "Olá, como você está?",
  "originalContent": {
    "type": "text",
    "payload": {
      "text": "Olá, como você está?"
    }
  }
}
```

### **Impacto na Aplicação**

- ✅ **Frontend**: Pode acessar `dialog.content.text` diretamente
- ✅ **APIs**: Retornam o texto real da mensagem
- ✅ **Logs**: Mostram o conteúdo real das mensagens
- ✅ **Debugging**: Facilita identificação de problemas

---

---

## 🤖 **Execução Automática de Agentes**

### **Visão Geral**

Nova funcionalidade implementada para executar automaticamente agentes quando uma mensagem é **enviada ou recebida** em uma thread com integração ativa que possui um agente vinculado com status `active`. O agente agora responde tanto a mensagens recebidas quanto a mensagens enviadas por nós.

### **Fluxo de Execução Automática**

```mermaid
graph TD
    A[Mensagem Enviada/Recebida] --> B[Processar Contato e Thread]
    B --> C[Verificar Integração]
    C --> D{Integração tem Agente?}
    D -->|Não| E[Finalizar Processamento]
    D -->|Sim| F[Verificar Status do Agente]
    F --> G{Agente está Active?}
    G -->|Não| H[Finalizar Processamento]
    G -->|Sim| I{Integração está Active?}
    I -->|Não| J[Finalizar Processamento]
    I -->|Sim| K[Executar Agente no Agno]
    K --> L[Enviar Resposta via WhatsApp]
    L --> M[Salvar Resposta no Dialog]
    M --> N[Finalizar Processamento]
```

### **Implementação Técnica**

#### **1. Serviço AgnoAgentService**

```typescript
@Injectable()
export class AgnoAgentService {
  private readonly axiosInstance: AxiosInstance;

  constructor(private readonly configService: ConfigService) {
    const agnoBaseUrl = this.configService.get<string>(
      'AGNO_BASE_URL',
      'http://localhost:8000',
    );

    this.axiosInstance = axios.create({
      baseURL: agnoBaseUrl,
      timeout: 30000, // 30 segundos
      headers: { 'Content-Type': 'application/json' },
    });
  }

  async executeAgent(
    message: string,
    sessionId: string,
    agent: any,
    contactId: string,
    credentialId: string,
  ): Promise<AgnoResponse | null> {
    // Implementação da execução do agente
  }
}
```

#### **2. Integração no WhatsApp Service**

```typescript
private async executeAgentIfAvailable(
  message: WebhookRequest,
  credential: any,
  contact: Contact,
  threadId: string,
): Promise<void> {
  // 1. Verificar se a integração possui um agente vinculado
  if (!credential.agentId) {
    this.logger.log(`📋 Integração sem agente vinculado`);
    return;
  }

  // 2. Buscar informações completas do agente
  const agent = await this.prisma.agent.findUnique({
    where: { id: credential.agentId },
    include: { currentModel: true, workspace: true },
  });

  // 3. Verificar se o agente está ativo
  if (agent.status !== 'active') {
    this.logger.log(`📋 Agente não está ativo`);
    return;
  }

  // 4. Verificar se a integração está ativa
  if (credential.status !== 'active') {
    this.logger.log(`📋 Integração não está ativa`);
    return;
  }

  // 5. Verificar se é uma mensagem enviada ou recebida
  const isMessageFromMe = message.metadata.fromMe;
  this.logger.log(`📋 Processando mensagem - FromMe: ${isMessageFromMe}`, {
    sessionId: message.session_id,
    messageId: message.metadata.messageId,
    willExecuteAgent: true, // ✅ Agora executa agente para ambas as direções
  });

  // 6. Executar agente no Agno
  const agnoResponse = await this.agnoAgentService.executeAgent(
    message.content?.payload?.text || '',
    message.session_id,
    agent,
    contact.id,
    credential.id,
  );

  // 7. Enviar resposta do agente via WhatsApp
  await this.sendAgentResponse(agnoResponse, credential, contact);

  // 8. Salvar resposta do agente no dialog
  await this.saveAgentResponseDialog(agnoResponse, threadId, credential.id);
}
```

### **Configuração Necessária**

#### **1. Variável de Ambiente**

```bash
# URL do serviço Agno
AGNO_BASE_URL=http://localhost:8000
```

#### **2. Vínculo de Agente à Integração**

```typescript
// Atualizar integração com agentId
await prisma.credential.update({
  where: { id: credentialId },
  data: { agentId: agentId },
});
```

#### **3. Status do Agente**

```typescript
// Agente deve estar com status 'active'
await prisma.agent.update({
  where: { id: agentId },
  data: { status: 'active' },
});
```

### **Logs de Exemplo**

````bash
🤖 Iniciando execução automática do agente
📋 agentId: '5c408924-87a1-4403-aaf7-9432394598c1'
📋 agentName: 'Assistente de Vendas'
📋 agentSlug: 'sales-assistant'
📋 contactId: '069d2a94-5101-4bcb-8ccd-669b4809fe13'
📋 contactName: 'João Silva'
📋 threadId: '7eb17112-3517-42ee-9799-3a5e4e47a6ff'
📋 messageLength: 25
📋 fromMe: false (mensagem recebida)
📋 willExecuteAgent: true

🚀 Requisição para Agno: POST /api/v1/credential/whatsapp/webhook
📋 url: '/api/v1/credential/whatsapp/webhook'
📋 method: 'POST'
📋 data: '{"session_id":"a75e14c0-fa53-4846-b5b3-c965771664a7","sender":{"entity":"contact","identifier":"069d2a94-5101-4bcb-8ccd-669b4809fe13","app":"whatsapp-api"},"destination":{"entity":"agent","identifier":"5c408924-87a1-4403-aaf7-9432394598c1","app":"agent"},"content":{"type":"text","payload":{"text":"Olá, preciso de ajuda"}},"metadata":{"credentialId":"credential-123","agentId":"5c408924-87a1-4403-aaf7-9432394598c1","agentSlug":"sales-assistant","timestamp":"2025-08-17T04:07:03.000Z"},"timestamp":"2025-08-17T04:07:03.000Z","agent":{"id":"5c408924-87a1-4403-aaf7-9432394598c1","slug":"sales-assistant","name":"Assistente de Vendas","instructions":"Você é um assistente de vendas...","currentModelId":"model-123","workspaceId":"workspace-456"}}...'

✅ Resposta do Agno: 200
📋 url: '/api/v1/credential/whatsapp/webhook'
📋 status: 200
📋 data: '{"session_id":"a75e14c0-fa53-4846-b5b3-c965771664a7","sender":{"entity":"agent","identifier":"5c408924-87a1-4403-aaf7-9432394598c1","app":"agent"},"destination":{"entity":"contact","identifier":"069d2a94-5101-4bcb-8ccd-669b4809fe13","app":"whatsapp-api"},"content":{"type":"text","payload":{"text":"Olá! Sou o assistente de vendas. Como posso ajudá-lo hoje?"}},"metadata":{"agentId":"5c408924-87a1-4403-aaf7-9432394598c1","timestamp":"2025-08-17T04:07:05.000Z"},"timestamp":"2025-08-17T04:07:05.000Z","agent":{"id":"5c408924-87a1-4403-aaf7-9432394598c1","slug":"sales-assistant","name":"Assistente de Vendas"}}...'

✅ Agente executado com sucesso
📋 agentId: '5c408924-87a1-4403-aaf7-9432394598c1'
📋 agentName: 'Assistente de Vendas'
📋 responseLength: 45
📋 threadId: '7eb17112-3517-42ee-9799-3a5e4e47a6ff'

📤 Resposta do agente enviada via WhatsApp
📋 phoneNumber: '554896839045'
📋 messageId: '3A7D8A09F9E540833808'
📋 responseLength: 45
📋 sessionId: 'a75e14c0-fa53-4846-b5b3-c965771664a7'

💾 Resposta do agente salva no dialog
📋 threadId: '7eb17112-3517-42ee-9799-3a5e4e47a6ff'
📋 agentId: '5c408924-87a1-4403-aaf7-9432394598c1'
📋 responseLength: 45

#### **Exemplo: Mensagem Enviada por Nós**
```bash
📋 Processando mensagem - FromMe: true
📋 sessionId: 'a75e14c0-fa53-4846-b5b3-c965771664a7'
📋 messageId: '3A7D8A09F9E540833809'
📋 willExecuteAgent: true

🤖 Iniciando execução automática do agente
📋 agentId: '5c408924-87a1-4403-aaf7-9432394598c1'
📋 agentName: 'Assistente de Vendas'
📋 agentSlug: 'sales-assistant'
📋 contactId: '069d2a94-5101-4bcb-8ccd-669b4809fe13'
📋 contactName: 'João Silva'
📋 threadId: '7eb17112-3517-42ee-9799-3a5e4e47a6ff'
📋 messageLength: 35
📋 fromMe: true (mensagem enviada por nós)
📋 willExecuteAgent: true

✅ Agente executado com sucesso
📋 agentId: '5c408924-87a1-4403-aaf7-9432394598c1'
📋 agentName: 'Assistente de Vendas'
📋 responseLength: 52
📋 threadId: '7eb17112-3517-42ee-9799-3a5e4e47a6ff'
````

### **Tratamento de Erros**

#### **1. Agente Não Encontrado**

```bash
⚠️ Agente não encontrado
📋 agentId: 'agent-123'
📋 credentialId: 'credential-456'
```

#### **2. Agente Não Ativo**

```bash
📋 Agente não está ativo
📋 agentId: '5c408924-87a1-4403-aaf7-9432394598c1'
📋 agentName: 'Assistente de Vendas'
📋 status: 'pending'
```

#### **3. Integração Não Ativa**

```bash
📋 Integração não está ativa
📋 credentialId: 'credential-123'
📋 credentialName: 'WhatsApp Business'
📋 status: 'inactive'
```

#### **4. Erro na Execução do Agno**

```bash
❌ Erro ao executar agente no Agno
📋 agentId: '5c408924-87a1-4403-aaf7-9432394598c1'
📋 agentName: 'Assistente de Vendas'
📋 error: 'Connection timeout'
📋 response: '{"error":"timeout"}'
```

### **Benefícios da Implementação**

- ✅ **Automação Completa**: Respostas automáticas baseadas em agentes
- ✅ **Integração Seamless**: Comunicação transparente entre WhatsApp e Agno
- ✅ **Contexto Preservado**: Histórico completo de conversas
- ✅ **Flexibilidade**: Múltiplos agentes por integração
- ✅ **Monitoramento**: Logs detalhados para debugging
- ✅ **Tratamento de Erros**: Fallbacks graciosos em caso de falha
- ✅ **Performance**: Cache e otimizações implementadas

### **Execução Bidirecional de Agentes**

#### **Nova Funcionalidade: Resposta a Mensagens Enviadas**

A partir da versão 1.6.0, o agente agora responde tanto a mensagens **recebidas** quanto a mensagens **enviadas por nós**. Isso permite:

- ✅ **Conversas Iniciadas por Nós**: O agente pode iniciar conversas e responder a interações
- ✅ **Follow-up Automático**: Após enviarmos uma mensagem, o agente pode fazer follow-up
- ✅ **Qualificação Ativa**: O agente pode fazer perguntas e qualificar leads ativamente
- ✅ **Engajamento Bidirecional**: Conversas mais naturais e interativas

#### **Exemplo de Fluxo Bidirecional**

```bash
1. Nós enviamos: "Olá! Temos uma oferta especial para você"
2. Agente executa e responde: "Que oferta é essa? Estou interessado!"
3. Nós enviamos: "50% de desconto em todos os produtos"
4. Agente executa e responde: "Ótimo! Como posso aproveitar?"
```

### **Cenários de Uso**

1. **Atendimento Automático**: Agentes respondem automaticamente a clientes
2. **Qualificação de Leads**: Agentes fazem perguntas e qualificam leads
3. **Suporte Técnico**: Agentes fornecem suporte básico 24/7
4. **Vendas**: Agentes conduzem conversas de vendas
5. **Agendamento**: Agentes agendam reuniões e compromissos
6. **Follow-up Ativo**: Agentes fazem follow-up após mensagens enviadas
7. **Engajamento Proativo**: Agentes iniciam conversas e mantêm engajamento

---

**Data**: 17/08/2025  
**Versão**: 1.6.1  
**Status**: ✅ Implementado, Testado e Documentado
