#!/bin/bash

# Script de teste para o webhook do Whatsmeow
# Este script demonstra como testar a integração entre Whatsmeow e o backend

echo "🎯 Testando Webhook do Whatsmeow"
echo "================================"

# URL base do backend
BACKEND_URL="http://localhost:3001"

# Função para testar o webhook
test_webhook() {
    local test_name="$1"
    local payload="$2"
    
    echo ""
    echo "🧪 Teste: $test_name"
    echo "📤 Enviando payload:"
    echo "$payload" | jq . 2>/dev/null || echo "$payload"
    echo ""
    
    # Enviar requisição POST para o webhook
    response=$(curl -s -w "\n%{http_code}" \
        -X POST \
        -H "Content-Type: application/json" \
        -H "User-Agent: Whatsmeow-Test/1.0" \
        -H "X-Test-Header: Teste de integração Whatsmeow" \
        -d "$payload" \
        "$BACKEND_URL/api/app/whatsapp-web/webhook")
    
    # Separar resposta e código HTTP
    http_code=$(echo "$response" | tail -n1)
    response_body=$(echo "$response" | head -n -1)
    
    echo "📥 Resposta (HTTP $http_code):"
    echo "$response_body" | jq . 2>/dev/null || echo "$response_body"
    echo ""
    echo "----------------------------------------"
}

# Teste 1: Mensagem de texto simples
test_webhook "Mensagem de Texto" '{
    "event": "message",
    "from": "5511999999999@s.whatsapp.net",
    "to": "5511888888888@s.whatsapp.net",
    "message": "Olá! Este é um teste do webhook do Whatsmeow.",
    "message_id": "msg_123456",
    "timestamp": "2024-01-15T10:30:00Z",
    "session_id": "session_123",
    "metadata": {
        "test": true,
        "source": "whatsmeow"
    }
}'

# Teste 2: Mensagem com mídia
test_webhook "Mensagem com Mídia" '{
    "event": "message",
    "from": "5511999999999@s.whatsapp.net",
    "to": "5511888888888@s.whatsapp.net",
    "message": "Enviando uma imagem",
    "message_id": "msg_123457",
    "media": {
        "type": "image",
        "url": "https://example.com/image.jpg",
        "mime_type": "image/jpeg",
        "size": 1024000,
        "filename": "image.jpg",
        "caption": "Legenda da imagem"
    },
    "timestamp": "2024-01-15T10:31:00Z",
    "session_id": "session_123"
}'

# Teste 3: Status de conexão
test_webhook "Status de Conexão" '{
    "event": "status",
    "status": "connected",
    "user_id": "user_123",
    "session_id": "session_456",
    "timestamp": "2024-01-15T10:32:00Z"
}'

# Teste 4: Evento de conexão
test_webhook "Evento de Conexão" '{
    "event": "connection",
    "status": "connected",
    "user_id": "user_123",
    "session_id": "session_456",
    "device_info": {
        "platform": "linux",
        "version": "1.0.2"
    },
    "timestamp": "2024-01-15T10:33:00Z"
}'

# Teste 5: Atualização de grupo
test_webhook "Atualização de Grupo" '{
    "event": "group_update",
    "group_id": "120363123456789012@g.us",
    "group_name": "Grupo de Teste",
    "action": "participant_added",
    "participants": [
        "5511999999999@s.whatsapp.net",
        "5511888888888@s.whatsapp.net"
    ],
    "timestamp": "2024-01-15T10:34:00Z"
}'

# Teste 6: Evento desconhecido
test_webhook "Evento Desconhecido" '{
    "event": "unknown_event",
    "data": "Dados de teste",
    "timestamp": "2024-01-15T10:35:00Z"
}'

# Teste 7: Payload inválido
echo ""
echo "🧪 Teste: Payload Inválido"
echo "📤 Enviando payload inválido..."
echo ""

response=$(curl -s -w "\n%{http_code}" \
    -X POST \
    -H "Content-Type: application/json" \
    -d '{"invalid": "data"}' \
    "$BACKEND_URL/api/app/whatsapp-web/webhook")

http_code=$(echo "$response" | tail -n1)
response_body=$(echo "$response" | head -n -1)

echo "📥 Resposta (HTTP $http_code):"
echo "$response_body" | jq . 2>/dev/null || echo "$response_body"
echo ""
echo "----------------------------------------"

echo ""
echo "✅ Testes concluídos!"
echo ""
echo "💡 Para ver os logs detalhados no console do backend,"
echo "   execute o backend com logs habilitados:"
echo "   pnpm dev"
echo ""
echo "🔗 Endpoint do webhook: $BACKEND_URL/api/app/whatsapp-web/webhook"
echo "📋 Método: POST"
echo "📄 Content-Type: application/json"
echo ""
echo "📚 Documentação completa: apps/backend/src/api/app/whatsapp-web/whatsmeow/WHATSMEOW_WEBHOOK_API.md"

