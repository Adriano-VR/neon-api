# Implementação do Sistema de Contatos do Widget

## Visão Geral

Foi implementado um sistema completo para capturar e gerenciar contatos de usuários que interagem com o widget de chat. O sistema salva automaticamente informações como IP, user agent, localização e histórico de mensagens.

## Componentes Implementados

### 1. Modelos de Dados (Prisma)

#### WidgetContact
- **Campos principais:**
  - `id`: Identificador único
  - `agentId`: ID do agente associado
  - `userId`: ID único gerado pelo widget
  - `ipAddress`: Endereço IP do usuário
  - `userAgent`: Informações do navegador
  - `country`, `city`, `region`: Dados de localização
  - `timezone`, `language`: Configurações do usuário
  - `referrer`: Página de origem
  - `firstVisit`, `lastVisit`: Timestamps de visita
  - `visitCount`: Contador de visitas
  - `isActive`: Status do contato
  - `metadata`: Dados adicionais em JSON

#### WidgetMessage
- **Campos principais:**
  - `id`: Identificador único
  - `widgetContactId`: Referência ao contato
  - `message`: Conteúdo da mensagem
  - `role`: Tipo da mensagem (USER, ASSISTANT, SYSTEM)
  - `timestamp`: Data/hora da mensagem
  - `metadata`: Dados adicionais em JSON

### 2. Serviços

#### WidgetContactService
- **Métodos principais:**
  - `createOrUpdateContact()`: Cria ou atualiza contato
  - `findContact()`: Busca contato por agentId e userId
  - `createMessage()`: Salva mensagem do chat
  - `getContactMessages()`: Busca histórico de mensagens
  - `getContactStats()`: Estatísticas de contatos por agente

### 3. Controllers

#### WidgetChatController
- **Endpoint:** `POST /api/widget/chat/stream`
- **Funcionalidades:**
  - Captura informações do request (IP, user agent, referrer)
  - Cria/atualiza contato automaticamente
  - Salva mensagens do usuário e assistente
  - Streaming de respostas em tempo real

#### WidgetStatsController
- **Endpoints:**
  - `GET /api/widget/stats/:agentId`: Estatísticas gerais
  - `GET /api/widget/stats/:agentId/contacts`: Lista de contatos

### 4. Frontend (Widget)

#### Melhorias Implementadas
- **Streaming de mensagens:** Integração com endpoint específico para widgets
- **Configurações dinâmicas:** Carregamento das configurações do `agent.widget`
- **Estilos personalizados:** Aplicação das cores e configurações do agente
- **Tratamento de erros:** Feedback visual para erros de conexão

## Fluxo de Funcionamento

### 1. Carregamento do Widget
```typescript
// Frontend carrega configurações do agente
const response = await fetch(`/api/widget/${agentId}`);
const { config } = await response.json();
```

### 2. Interação do Usuário
```typescript
// Usuário envia mensagem
const response = await fetch('/api/widget/chat/stream', {
  method: 'POST',
  body: JSON.stringify({
    message: userMessage,
    agentId: agentId,
    userId: userId,
  }),
});
```

### 3. Processamento no Backend
```typescript
// Backend captura informações e salva contato
const widgetContact = await widgetContactService.createOrUpdateContact({
  agentId,
  userId,
  ipAddress: req.ip,
  userAgent: req.headers['user-agent'],
  // ... outras informações
});
```

### 4. Salvamento de Mensagens
```typescript
// Salva mensagem do usuário
await widgetContactService.createMessage({
  widgetContactId: widgetContact.id,
  message: userMessage,
  role: MessageRole.USER,
});

// Salva resposta do assistente
await widgetContactService.createMessage({
  widgetContactId: widgetContact.id,
  message: assistantResponse,
  role: MessageRole.ASSISTANT,
});
```

## Endpoints Disponíveis

### Widget Chat
- **POST** `/api/widget/chat/stream` - Chat com streaming
- **POST** `/api/widget/:agentId` - Configurações do widget

### Estatísticas
- **GET** `/api/widget/stats/:agentId` - Estatísticas gerais
- **GET** `/api/widget/stats/:agentId/contacts` - Lista de contatos

## Dados Capturados

### Informações do Usuário
- Endereço IP
- User Agent (navegador/dispositivo)
- País, cidade, região (quando disponível)
- Fuso horário e idioma
- Página de referência

### Histórico de Interação
- Todas as mensagens enviadas
- Respostas do assistente
- Timestamps de cada interação
- Contador de visitas

### Metadados
- Configurações do widget
- Informações da sessão
- Dados personalizados

## Segurança e Privacidade

### Medidas Implementadas
- **CORS configurado** para acesso público do widget
- **Validação de dados** em todos os endpoints
- **Sanitização** de inputs do usuário
- **Logs detalhados** para auditoria

### Considerações de Privacidade
- IPs são capturados para análise de uso
- Dados são armazenados de forma segura
- Usuários podem ser identificados por ID único
- Histórico completo é mantido para análise

## Testes

### Script de Teste
```bash
npx tsx scripts/test-widget-contacts.ts
```

### Funcionalidades Testadas
- ✅ Criação de contatos
- ✅ Salvamento de mensagens
- ✅ Busca de contatos
- ✅ Estatísticas
- ✅ Limpeza de dados de teste

## Próximos Passos

### Melhorias Futuras
1. **Geolocalização:** Integração com serviço de IP para obter localização
2. **Analytics:** Dashboard para visualizar estatísticas
3. **Exportação:** Funcionalidade para exportar dados de contatos
4. **Notificações:** Alertas para novos contatos
5. **Segmentação:** Agrupamento de contatos por características

### Integrações Possíveis
- **CRM:** Sincronização com sistemas de CRM
- **Email Marketing:** Integração com plataformas de email
- **Analytics:** Google Analytics ou similar
- **Chatbots:** Integração com outros sistemas de chat

## Conclusão

O sistema de contatos do widget está totalmente funcional e pronto para uso em produção. Ele captura automaticamente todas as interações dos usuários, permitindo análise detalhada do comportamento e criação de leads qualificados.

A implementação segue as melhores práticas de desenvolvimento, com código limpo, bem documentado e testado. O sistema é escalável e pode ser facilmente estendido com novas funcionalidades conforme necessário.
