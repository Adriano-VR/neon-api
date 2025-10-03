# 📱 API de Integração WAHA

Esta documentação descreve todas as rotas disponíveis para integração com o WAHA (WhatsApp HTTP API) no SuperSquad.

## 🔗 Base URL

```
https://api.supersquad.app
```

## 🔐 Autenticação

Todas as rotas requerem autenticação via JWT Bearer Token:

```http
Authorization: Bearer <seu-jwt-token>
```

## 📋 Índice

- [Sessões](#sessões)
- [Mensagens](#mensagens)
- [Perfil](#perfil)
- [QR Code](#qr-code)
- [Integração](#integração)

---

## 🖥️ Sessões

### Listar todas as sessões

```http
GET /api/apps/waha/sessions
```

### Obter detalhes de uma sessão

```http
GET /api/apps/waha/sessions/{sessionId}
```

### Criar nova sessão

```http
POST /api/apps/waha/sessions
Content-Type: application/json

{
  "name": "minha-sessao",
  "config": {
    "engine": "WEBJS",
    "webhook": {
      "url": "https://webhook.site/123",
      "events": ["messages", "connection"]
    }
  }
}
```

### Atualizar configuração de uma sessão

```http
POST /api/apps/waha/sessions/{sessionId}
Content-Type: application/json

{
  "config": {
    "webhook": {
      "url": "https://novo-webhook.site/456",
      "events": ["messages", "connection", "contacts"]
    }
  }
}
```

### Deletar uma sessão

```http
DELETE /api/apps/waha/sessions/{sessionId}
```

### Iniciar uma sessão

```http
POST /api/apps/waha/sessions/{sessionId}/start
```

### Parar uma sessão

```http
POST /api/apps/waha/sessions/{sessionId}/stop
```

### Reiniciar uma sessão

```http
POST /api/apps/waha/sessions/{sessionId}/restart
```

### Fazer logout de uma sessão

```http
POST /api/apps/waha/sessions/{sessionId}/logout
```

### Obter screenshot da sessão

```http
GET /api/apps/waha/sessions/{sessionId}/screenshot?format=base64
```

### Obter informações do perfil da sessão

```http
GET /api/apps/waha/sessions/{sessionId}/me
```

### Obter QR Code da sessão

```http
GET /api/apps/waha/sessions/{sessionId}/qr?format=base64
```

### Solicitar código de pareamento

```http
POST /api/apps/waha/sessions/{sessionId}/auth/request-code
Content-Type: application/json

{
  "phoneNumber": "5511999999999"
}
```

---

## 📤 Mensagens

### Enviar mensagem de texto

```http
POST /api/apps/waha/messages/{sessionId}/send
Content-Type: application/json

{
  "to": "5511999999999@s.whatsapp.net",
  "text": "Olá! Como você está?",
  "options": {
    "replyTo": "msg_123",
    "mentions": ["5511999999999@s.whatsapp.net"]
  }
}
```

### Enviar mensagem de mídia

```http
POST /api/apps/waha/messages/{sessionId}/send-media
Content-Type: application/json

{
  "to": "5511999999999@s.whatsapp.net",
  "media": {
    "type": "image",
    "data": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQ...",
    "filename": "foto.jpg"
  },
  "caption": "Veja esta foto!"
}
```

### Enviar mensagem de localização

```http
POST /api/apps/waha/messages/{sessionId}/send-location
Content-Type: application/json

{
  "to": "5511999999999@s.whatsapp.net",
  "location": {
    "latitude": -23.5505,
    "longitude": -46.6333,
    "description": "São Paulo, SP"
  }
}
```

### Enviar mensagem de contato

```http
POST /api/apps/waha/messages/{sessionId}/send-contact
Content-Type: application/json

{
  "to": "5511999999999@s.whatsapp.net",
  "contact": {
    "name": "João Silva",
    "number": "5511888888888",
    "organization": "Empresa XYZ"
  }
}
```

### Obter mensagens de um chat

```http
GET /api/apps/waha/messages/{sessionId}/messages?chatId=5511999999999@s.whatsapp.net&limit=50&offset=0
```

### Marcar mensagens como lidas

```http
POST /api/apps/waha/messages/{sessionId}/messages/read
Content-Type: application/json

{
  "chatId": "5511999999999@s.whatsapp.net",
  "messageIds": ["msg_123", "msg_456"]
}
```

### Enviar indicador de digitação

```http
POST /api/apps/waha/messages/{sessionId}/messages/typing
Content-Type: application/json

{
  "chatId": "5511999999999@s.whatsapp.net",
  "duration": 5000
}
```

---

## 👤 Perfil

### Obter informações do perfil

```http
GET /api/apps/waha/profile/{sessionId}
```

### Atualizar nome de exibição

```http
PUT /api/apps/waha/profile/{sessionId}/push-name
Content-Type: application/json

{
  "pushName": "Meu Nome Atualizado"
}
```

### Atualizar perfil de negócio

```http
PUT /api/apps/waha/profile/{sessionId}/business-profile
Content-Type: application/json

{
  "businessProfile": {
    "description": "Descrição do meu negócio",
    "email": "contato@empresa.com",
    "website": ["https://empresa.com"]
  }
}
```

### Atualizar foto do perfil

```http
POST /api/apps/waha/profile/{sessionId}/profile-picture
Content-Type: application/json

{
  "image": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQ...",
  "type": "image/jpeg"
}
```

### Obter foto do perfil

```http
GET /api/apps/waha/profile/{sessionId}/profile-picture
```

### Criar status

```http
POST /api/apps/waha/profile/{sessionId}/status
Content-Type: application/json

{
  "type": "text",
  "content": {
    "text": "Meu status de hoje!"
  }
}
```

### Obter status

```http
GET /api/apps/waha/profile/{sessionId}/status
```

### Criar contato

```http
POST /api/apps/waha/profile/{sessionId}/contacts
Content-Type: application/json

{
  "contact": {
    "name": "João Silva",
    "number": "5511888888888",
    "organization": "Empresa XYZ"
  }
}
```

### Obter contatos

```http
GET /api/apps/waha/profile/{sessionId}/contacts
```

### Obter contato específico

```http
GET /api/apps/waha/profile/{sessionId}/contacts/{contactId}
```

### Atualizar contato

```http
PUT /api/apps/waha/profile/{sessionId}/contacts/{contactId}
Content-Type: application/json

{
  "contact": {
    "name": "João Silva Atualizado",
    "number": "5511888888888",
    "organization": "Nova Empresa"
  }
}
```

### Criar chat

```http
POST /api/apps/waha/profile/{sessionId}/chats
Content-Type: application/json

{
  "chat": {
    "type": "group",
    "participants": ["5511999999999@s.whatsapp.net"],
    "name": "Meu Grupo"
  }
}
```

### Obter chats

```http
GET /api/apps/waha/profile/{sessionId}/chats
```

### Obter chat específico

```http
GET /api/apps/waha/profile/{sessionId}/chats/{chatId}
```

---

## 📱 QR Code

### Iniciar sessão

```http
POST /api/apps/waha/qr/{sessionId}/start
Content-Type: application/json

{
  "config": {
    "engine": "WEBJS",
    "webhook": {
      "url": "https://webhook.site/123",
      "events": ["messages", "connection"]
    }
  }
}
```

### Iniciar sessão e gerar QR Code

```http
POST /api/apps/waha/qr/{sessionId}/start-and-qr
Content-Type: application/json

{
  "config": {
    "engine": "WEBJS"
  }
}
```

### Gerar QR Code

```http
GET /api/apps/waha/qr/{sessionId}
```

### Verificar se precisa de QR Code

```http
GET /api/apps/waha/qr/{sessionId}/check
```

### Gerar QR Code se necessário

```http
POST /api/apps/waha/qr/{sessionId}/generate-if-needed
```

### Aguardar QR Code

```http
POST /api/apps/waha/qr/{sessionId}/wait?maxAttempts=10&delayMs=2000
```

### Parar sessão

```http
POST /api/apps/waha/qr/{sessionId}/stop
```

### Limpar QR Code

```http
POST /api/apps/waha/qr/{sessionId}/clear
```

### Health check

```http
GET /api/apps/waha/qr/health
```

---

## 🔗 Integração

### Listar sessões de uma integração

```http
GET /api/sessions?credentialId=uuid-da-integracao
```

### Criar sessão em uma integração

```http
POST /api/sessions?credentialId=uuid-da-integracao
Content-Type: application/json

{
  "name": "minha-sessao"
}
```

### Obter detalhes de uma sessão

```http
GET /api/sessions/{sessionId}?credentialId=uuid-da-integracao
```

### Deletar sessão

```http
DELETE /api/sessions/{sessionId}?credentialId=uuid-da-integracao
```

### Ativar/desativar sessão

```http
PATCH /api/sessions/{sessionId}/active?credentialId=uuid-da-integracao
Content-Type: application/json

{
  "isActive": true
}
```

### Obter QR Code

```http
GET /api/sessions/{sessionId}/qr?credentialId=uuid-da-integracao
```

### Enviar mensagem

```http
POST /api/sessions/{sessionId}/send?credentialId=uuid-da-integracao
Content-Type: application/json

{
  "to": "5511999999999",
  "message": "Olá! Como você está?"
}
```

### Resetar sessão

```http
POST /api/sessions/{sessionId}/reset?credentialId=uuid-da-integracao
```

### Solicitar código de pareamento

```http
POST /api/sessions/{sessionId}/pairing-code?credentialId=uuid-da-integracao
Content-Type: application/json

{
  "phoneNumber": "5511999999999"
}
```

---

## 📊 Respostas

### Sucesso

```json
{
  "success": true,
  "data": {
    // dados da resposta
  },
  "message": "Operação realizada com sucesso"
}
```

### Erro

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Descrição do erro"
  }
}
```

---

## 🔧 Configuração

### Variáveis de Ambiente

```env
# URL do servidor WAHA
WAHA_BASE_URL=https://waha.supersquad.app

# Chave da API do WAHA
WAHA_API_KEY=admin

# URL do webhook para receber eventos
WAHA_WEBHOOK_URL=https://api.supersquad.app/webhooks/waha
```

---

## 📝 Exemplos de Uso

### Exemplo 1: Criar sessão e conectar

```javascript
// 1. Criar sessão
const session = await fetch('/api/apps/waha/sessions', {
  method: 'POST',
  headers: {
    Authorization: 'Bearer ' + token,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    name: 'minha-sessao',
    config: {
      engine: 'WEBJS',
    },
  }),
});

// 2. Iniciar sessão
await fetch(`/api/apps/waha/sessions/${session.id}/start`, {
  method: 'POST',
  headers: { Authorization: 'Bearer ' + token },
});

// 3. Obter QR Code
const qr = await fetch(`/api/apps/waha/sessions/${session.id}/qr`, {
  headers: { Authorization: 'Bearer ' + token },
});

// 4. Escanear QR Code com WhatsApp
// 5. Enviar mensagem
await fetch(`/api/apps/waha/messages/${session.id}/send`, {
  method: 'POST',
  headers: {
    Authorization: 'Bearer ' + token,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    to: '5511999999999@s.whatsapp.net',
    text: 'Olá! Conectado com sucesso!',
  }),
});
```

### Exemplo 2: Enviar mensagem de mídia

```javascript
const response = await fetch('/api/apps/waha/messages/session_123/send-media', {
  method: 'POST',
  headers: {
    Authorization: 'Bearer ' + token,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    to: '5511999999999@s.whatsapp.net',
    media: {
      type: 'image',
      data: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQ...',
      filename: 'foto.jpg',
    },
    caption: 'Veja esta foto incrível!',
  }),
});
```

---

## 🚨 Códigos de Erro

| Código                  | Descrição                     |
| ----------------------- | ----------------------------- |
| `SESSION_NOT_FOUND`     | Sessão não encontrada         |
| `SESSION_NOT_CONNECTED` | Sessão não está conectada     |
| `INVALID_PHONE_NUMBER`  | Número de telefone inválido   |
| `MESSAGE_TOO_LONG`      | Mensagem muito longa          |
| `MEDIA_TOO_LARGE`       | Arquivo de mídia muito grande |
| `RATE_LIMIT_EXCEEDED`   | Limite de taxa excedido       |
| `UNAUTHORIZED`          | Não autorizado                |
| `FORBIDDEN`             | Acesso negado                 |
| `INTERNAL_ERROR`        | Erro interno do servidor      |

---

## 📞 Suporte

Para dúvidas ou problemas com a API, entre em contato:

- **Email**: suporte@supersquad.app
- **Documentação**: https://docs.supersquad.app
- **GitHub**: https://github.com/supersquad/backend/issues
