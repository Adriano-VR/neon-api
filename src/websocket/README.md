# WebSocket Module - SuperSquad

Este módulo implementa funcionalidades de WebSocket para comunicação em tempo real no SuperSquad, seguindo as melhores práticas do NestJS.

## 📁 Estrutura

```
websocket/
├── events.gateway.ts          # Gateway principal WebSocket
├── websocket.service.ts       # Serviço para uso em outros módulos
├── websocket.module.ts        # Módulo WebSocket
├── types/
│   └── websocket.types.ts     # Interfaces e tipos TypeScript
├── guards/
│   └── ws-auth.guard.ts       # Guard de autenticação WebSocket
├── filters/
│   └── ws-exception.filter.ts # Filtro de exceções WebSocket
└── examples/
    └── websocket-demo.controller.ts # Controller de demonstração
```

## 🚀 Funcionalidades

### EventsGateway

- **Conexão/Desconexão**: Gerencia clientes conectados
- **Chat em tempo real**: Mensagens instantâneas
- **Salas (Rooms)**: Entrada/saída de salas específicas
- **Status de digitação**: Indicadores visuais
- **Notificações**: Sistema de notificações em tempo real
- **Dados em lote**: Processamento assíncrono com Observable

### WebSocketService

- **Emissão de eventos**: Para clientes, salas ou todos
- **Notificações**: Sistema centralizado de notificações
- **Atualizações de entidades**: Agentes, tasks, threads
- **Estatísticas**: Monitoramento de conexões

## 🔧 Configuração

### 1. Dependências

```bash
pnpm add @nestjs/websockets @nestjs/platform-socket.io socket.io @types/socket.io
```

### 2. Variáveis de Ambiente

```env
FRONTEND_URL=http://localhost:3000  # URL do frontend para CORS
JWT_SECRET=your-jwt-secret          # Secret para autenticação
```

### 3. Integração no AppModule

```typescript
import { WebSocketModule } from './websocket/websocket.module';

@Module({
  imports: [
    // ... outros módulos
    WebSocketModule,
  ],
})
export class AppModule {}
```

## 📡 Uso no Frontend

### Conexão WebSocket

```typescript
import { io } from 'socket.io-client';

const socket = io('http://localhost:3001/events', {
  auth: {
    token: 'your-jwt-token',
  },
});

// Escutar eventos
socket.on('connection_established', (data) => {
  console.log('Conectado:', data);
});

socket.on('new_chat_message', (message) => {
  console.log('Nova mensagem:', message);
});
```

### Enviar Mensagens

```typescript
// Mensagem de chat
socket.emit('chat_message', {
  content: 'Olá mundo!',
  threadId: 'thread-123',
  room: 'room-456',
});

// Entrar em sala
socket.emit('join_room', { room: 'thread-123' });

// Status de digitação
socket.emit('typing_status', {
  room: 'thread-123',
  isTyping: true,
  userId: 'user-456',
});
```

## 🛠️ Uso em Outros Módulos

### Injetar WebSocketService

```typescript
import { WebSocketService } from '../websocket/websocket.service';

@Injectable()
export class ChatService {
  constructor(private webSocketService: WebSocketService) {}

  async sendMessage(message: any) {
    // Emitir para sala específica
    await this.webSocketService.emitChatUpdate('thread-123', message);
  }

  async notifyUser(userId: string, notification: any) {
    // Notificar usuário específico
    await this.webSocketService.notifyClient(userId, 'message', notification);
  }
}
```

## 📊 Endpoints de Demonstração

### GET /websocket-demo/stats

Obtém estatísticas das conexões WebSocket.

### POST /websocket-demo/notify-all

```json
{
  "type": "info",
  "title": "Notificação",
  "message": "Mensagem para todos"
}
```

### POST /websocket-demo/notify-client

```json
{
  "clientId": "socket-id-123",
  "notification": {
    "type": "success",
    "title": "Sucesso",
    "message": "Operação realizada"
  }
}
```

### POST /websocket-demo/notify-room

```json
{
  "room": "thread-123",
  "notification": {
    "type": "warning",
    "title": "Atenção",
    "message": "Algo importante aconteceu"
  }
}
```

## 🔐 Autenticação

O WebSocket suporta autenticação JWT através de:

1. **Headers de autorização**: `Authorization: Bearer <token>`
2. **Query parameters**: `?token=<jwt-token>`
3. **Handshake auth**: `socket.auth.token = <jwt-token>`

## 🎯 Eventos Disponíveis

### Cliente → Servidor

- `chat_message`: Enviar mensagem de chat
- `join_room`: Entrar em sala
- `leave_room`: Sair de sala
- `typing_status`: Status de digitação
- `notification`: Enviar notificação
- `bulk_data_request`: Requisição de dados em lote

### Servidor → Cliente

- `connection_established`: Confirmação de conexão
- `new_chat_message`: Nova mensagem recebida
- `user_joined_room`: Usuário entrou na sala
- `user_left_room`: Usuário saiu da sala
- `typing_status_update`: Atualização de status de digitação
- `notification`: Notificação recebida
- `bulk_data_item`: Item de dados em lote
- `error`: Erro ocorrido

## 🧪 Testes

Para testar a implementação:

1. **Inicie o servidor**:

   ```bash
   pnpm run dev
   ```

2. **Acesse as estatísticas**:

   ```bash
   curl http://localhost:3001/websocket-demo/stats
   ```

3. **Teste notificação**:
   ```bash
   curl -X POST http://localhost:3001/websocket-demo/notify-all \
     -H "Content-Type: application/json" \
     -d '{"type":"info","title":"Teste","message":"WebSocket funcionando!"}'
   ```

## 🔧 Personalização

### Adicionar Novos Eventos

1. Adicione o handler no `EventsGateway`
2. Defina os tipos em `websocket.types.ts`
3. Crie métodos no `WebSocketService` se necessário

### Customizar Autenticação

Modifique o `WsAuthGuard` para implementar sua lógica de autenticação específica.

### Adicionar Validação

Use pipes de validação nos handlers do gateway:

```typescript
@UsePipes(new ValidationPipe())
@SubscribeMessage('custom_event')
handleCustomEvent(@MessageBody() data: CustomDto) {
  // ...
}
```

## 📝 Logs

O módulo WebSocket gera logs detalhados para:

- Conexões/desconexões de clientes
- Mensagens recebidas/enviadas
- Erros de autenticação
- Exceções WebSocket

Configure o nível de log conforme necessário no seu ambiente.
