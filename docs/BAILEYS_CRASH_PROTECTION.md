# 🛡️ Proteção Contra Crashes do Baileys

## 📋 Visão Geral

Este documento descreve a implementação de proteção contra crashes do Baileys que podem derrubar a aplicação backend.

## 🚨 Problema

O Baileys (biblioteca do WhatsApp) pode gerar erros que derrubam toda a aplicação NestJS, causando downtime desnecessário.

## ✅ Solução Implementada

### 1. 🛡️ Wrapper de Proteção Específico para Baileys

Criamos o método `executeBaileysWithProtection()` que:

- **Captura todos os erros** do Baileys antes que cheguem ao sistema
- **Classifica os erros** em seguros e críticos
- **Previne crashes** para erros seguros do WhatsApp
- **Permite propagação** apenas de erros críticos do sistema

### 2. 🔍 Lista de Erros Seguros do Baileys

Os seguintes erros são considerados seguros e **NÃO** derrubam a aplicação:

```typescript
const safeBaileysErrors = [
  'connection closed',
  'stream errored',
  'conflict',
  'precondition required',
  'logged out',
  'connection update',
  'qr code expired',
  'authentication failed',
  'session expired',
  'invalid session',
  'connection timeout',
  'network error',
  'socket hang up',
  // ... e muitos outros
];
```

### 3. 🚨 Tratamento Global de Erros

No `main.ts`, implementamos:

```typescript
process.on('uncaughtException', (error) => {
  // Verifica se é erro do Baileys
  const isBaileysError =
    errorMessage.includes('baileys') || errorMessage.includes('whatsapp');

  if (isBaileysError) {
    console.warn('🛡️ Erro do Baileys capturado - Aplicação não será derrubada');
    return; // Não derruba a aplicação
  }
});

process.on('unhandledRejection', (reason, promise) => {
  // Mesmo tratamento para Promise rejections
});
```

### 4. 🛡️ Monitor de Saúde das Sessões

Sistema automático que:

- **Monitora** todas as sessões WhatsApp a cada 30 segundos
- **Detecta** sessões com muitos erros consecutivos
- **Reinicia automaticamente** sessões problemáticas
- **Limpa** histórico de erros antigos

### 5. 🔄 Sistema de Recuperação Automática

- **Detecta** sessões órfãs (ativas no banco mas não na memória)
- **Prepara** sessões para reconexão automática
- **Limpa** dados corrompidos

## 🛠️ Como Usar

### Para Novas Operações do Baileys

```typescript
// ❌ Antes (pode derrubar a aplicação)
const result = await makeWASocket(config);

// ✅ Agora (protegido)
const result = await this.executeBaileysWithProtection(
  async () => await makeWASocket(config),
  sessionId,
  'makeWASocket',
);
```

### Para Event Listeners

```typescript
// ❌ Antes
socket.ev.on('connection.update', async (update) => {
  // código que pode falhar
});

// ✅ Agora
socket.ev.on('connection.update', async (update) => {
  this.executeBaileysWithProtection(
    async () => {
      // código protegido
    },
    sessionId,
    'connection.update',
  ).catch((error) => {
    this.logger.error('Erro capturado:', error);
  });
});
```

## 📊 Monitoramento

### Logs Coloridos

Todos os logs incluem emojis e cores para facilitar debugging:

- 🛡️ Proteção ativa
- 📱 Erros do Baileys
- 🚨 Erros críticos
- ⚠️ Avisos
- ✅ Sucessos
- 🔄 Reconexões

### Métricas

O sistema rastreia:

- Número de erros por sessão
- Histórico de erros (últimos 20)
- Tempo entre reconexões
- Sessões problemáticas

## 🔧 Configurações

### Timeouts Protegidos

```typescript
connectTimeoutMs: 60000,    // 60s para conexão
qrTimeout: 40000,           // 40s para QR code
defaultQueryTimeoutMs: 30000, // 30s para queries
retryRequestDelayMs: 2000,  // 2s entre tentativas
```

### Limites de Proteção

```typescript
MAX_ERRORS_PER_SESSION: 10,
maxConsecutiveErrors: 5,
errorWindowMs: 60000,       // 1 minuto
recoveryDelayMs: 10000,     // 10 segundos
```

## 🧪 Testes

### Verificar Proteção

```bash
# Simular erro do Baileys
curl -X POST /api/sessions/test-error

# Verificar logs
tail -f logs/app.log | grep "🛡️"
```

### Monitor de Saúde

```bash
# Verificar sessões ativas
curl -X GET /api/sessions?credentialId=xxx

# Verificar status das sessões
curl -X GET /api/sessions/sessionId/status
```

## 🚀 Benefícios

1. **Zero Downtime**: Aplicação não cai mais por erros do Baileys
2. **Recuperação Automática**: Sessões se recuperam sozinhas
3. **Monitoramento**: Visibilidade completa do estado das sessões
4. **Logs Estruturados**: Fácil debugging com logs coloridos
5. **Performance**: Cache e otimizações mantêm performance

## 🔮 Próximos Passos

- [ ] Dashboard de monitoramento em tempo real
- [ ] Alertas automáticos para problemas críticos
- [ ] Métricas de performance das sessões
- [ ] Auto-scaling baseado no número de sessões

## 📝 Notas Importantes

- **Jamais fazer update** nas sessões, apenas criar e deletar
- **Sempre usar** o wrapper de proteção para operações do Baileys
- **Monitorar** os logs para detectar padrões de erro
- **Reiniciar** sessões problemáticas manualmente se necessário

---

**Implementado por**: Marco  
**Data**: 2024  
**Versão**: 1.0
