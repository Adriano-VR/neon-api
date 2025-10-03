# 🎯 WuzAPI - Módulo de Integração WhatsApp

Este módulo implementa uma integração completa com a API WuzAPI v3.0.0, fornecendo uma interface organizada e tipada para todas as operações do WhatsApp.

## 📁 Estrutura do Módulo

```
wuzapi/
├── services/
│   └── wuzapi-api.service.ts          # Service base para chamadas HTTP
├── types/
│   └── wuzapi.types.ts                # Interfaces TypeScript
├── admin/
│   ├── wuzapi-admin.service.ts        # Operações administrativas
│   └── wuzapi-admin.controller.ts     # Controller admin
├── session/
│   ├── wuzapi-session.service.ts      # Gerenciamento de sessão
│   └── wuzapi-session.controller.ts   # Controller sessão
├── webhook/
│   ├── wuzapi-webhook.service.ts      # Configuração de webhooks
│   └── wuzapi-webhook.controller.ts   # Controller webhook
├── user/
│   ├── wuzapi-user.service.ts         # Operações de usuário
│   └── wuzapi-user.controller.ts      # Controller usuário
├── chat/
│   ├── wuzapi-chat.service.ts         # Envio de mensagens
│   └── wuzapi-chat.controller.ts      # Controller chat
├── group/
│   ├── wuzapi-group.service.ts        # Gerenciamento de grupos
│   └── wuzapi-group.controller.ts     # Controller grupo
├── newsletter/
│   ├── wuzapi-newsletter.service.ts   # Newsletters
│   └── wuzapi-newsletter.controller.ts # Controller newsletter
├── wuzapi.service.ts                  # Service principal
├── wuzapi.module.ts                   # Módulo principal
├── wuzapi.yml                         # Documentação OpenAPI
└── index.ts                           # Exportações centralizadas
```

## 🚀 Funcionalidades

### 🔧 Administração

- Listar usuários
- Criar usuários
- Deletar usuários (simples e completo)

### 🔐 Sessão

- Conectar/desconectar do WhatsApp
- Obter QR Code
- Pareamento por telefone
- Configuração de proxy
- Configuração S3

### 🔗 Webhook

- Configurar webhook
- Atualizar webhook
- Remover webhook

### 👤 Usuário

- Verificar usuários
- Obter informações de usuários
- Gerenciar presença
- Obter avatares
- Listar contatos

### 💬 Chat

- Enviar mensagens (texto, imagem, áudio, vídeo, documento, sticker)
- Enviar localização e contatos
- Enviar templates e botões
- Enviar listas e enquetes
- Editar mensagens
- Deletar mensagens
- Marcar como lida
- Reagir a mensagens
- Baixar mídia
- Gerenciar presença do chat

### 👥 Grupo

- Criar grupos
- Listar grupos
- Obter informações do grupo
- Gerenciar participantes
- Configurar grupo (nome, tópico, foto)
- Configurar modo de anúncio
- Gerenciar mensagens efêmeras
- Links de convite

### 📰 Newsletter

- Listar newsletters inscritos

## 🛠️ Configuração

### Variáveis de Ambiente

```env
WUZAPI_URL=http://localhost:8080
```

### Uso no Módulo

```typescript
import { WuzapiModule } from './wuzapi/wuzapi.module';

@Module({
  imports: [
    WuzapiModule,
    // outros módulos...
  ],
})
export class AppModule {}
```

## 📝 Exemplos de Uso

### Enviar Mensagem de Texto

```typescript
import { WuzapiChatService } from './wuzapi';

@Injectable()
export class MyService {
  constructor(private readonly chatService: WuzapiChatService) {}

  async sendMessage(userToken: string, phone: string, message: string) {
    return this.chatService.sendText(userToken, {
      Phone: phone,
      Body: message,
    });
  }
}
```

### Conectar ao WhatsApp

```typescript
import { WuzapiSessionService } from './wuzapi';

@Injectable()
export class MyService {
  constructor(private readonly sessionService: WuzapiSessionService) {}

  async connect(userToken: string) {
    return this.sessionService.connect(userToken, {
      Subscribe: ['Message', 'ReadReceipt'],
      Immediate: false,
    });
  }
}
```

## 🔒 Autenticação

- **Endpoints Admin**: Requerem header `Authorization` com token de admin
- **Endpoints Padrão**: Requerem header `token` com token do usuário

## 📊 Logs

Todos os services incluem logging detalhado para facilitar debugging e monitoramento.

## 🎯 Princípios Aplicados

- **SOLID**: Cada service tem uma responsabilidade específica
- **Clean Code**: Código limpo e bem documentado
- **OOP**: Orientação a objetos com encapsulamento
- **Modularidade**: Estrutura organizada em módulos específicos
- **Tipagem**: Interfaces TypeScript para todas as operações
