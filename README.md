# WhatsApp Web API

🚀 API para integração com WhatsApp Web usando NestJS e whatsapp-web.js

## 📋 Descrição

Este projeto fornece uma API REST para enviar e receber mensagens do WhatsApp através da biblioteca `whatsapp-web.js`.

## 🛠️ Tecnologias

- **NestJS** - Framework Node.js
- **whatsapp-web.js** - Biblioteca para integração com WhatsApp Web
- **TypeScript** - Linguagem de programação

## 🚀 Como executar

### Pré-requisitos

- Node.js (versão 16 ou superior)
- npm ou yarn

### Instalação

```bash
# Instalar dependências
npm install

# Executar em modo desenvolvimento
npm run start:dev

# Executar em modo produção
npm run start:prod
```

## 📱 Primeira execução

Na primeira execução, você precisará escanear um QR Code com seu WhatsApp:

1. Execute o projeto: `npm run start:dev`
2. Aguarde a mensagem "📱 QR Code gerado! Escaneie com seu WhatsApp:"
3. Abra o WhatsApp no seu celular
4. Vá em Configurações > Aparelhos conectados > Conectar um aparelho
5. Escaneie o QR Code que aparecerá no console

## 🔌 Endpoints da API

### Health Check
```
GET /whatsapp/health
```

### Status do WhatsApp
```
GET /whatsapp/status
```

### Enviar mensagem
```
POST /whatsapp/send
Content-Type: application/json

{
  "to": "5511999999999",
  "message": "Olá! Esta é uma mensagem de teste."
}
```

## 📝 Exemplo de uso

```bash
# Verificar status
curl http://localhost:3000/whatsapp/status

# Enviar mensagem
curl -X POST http://localhost:3000/whatsapp/send \
  -H "Content-Type: application/json" \
  -d '{
    "to": "5511999999999",
    "message": "Olá! Esta é uma mensagem de teste."
  }'
```

## 🔧 Configuração

O projeto usa autenticação local, então os dados de sessão são salvos automaticamente na pasta `.wwebjs_auth`.

## 📞 Funcionalidades

- ✅ Conexão automática com WhatsApp Web
- ✅ Envio de mensagens
- ✅ Recebimento de mensagens
- ✅ Resposta automática para saudações
- ✅ Logs coloridos e emojis divertidos
- ✅ API REST completa

## 🐛 Solução de problemas

### Erro de conexão
- Verifique se o WhatsApp está conectado à internet
- Tente desconectar e reconectar o WhatsApp Web no celular

### QR Code não aparece
- Verifique se o Puppeteer está instalado corretamente
- Tente executar com `--no-sandbox` (já configurado)

## 📄 Licença

Este projeto faz parte do monorepo Agno.
