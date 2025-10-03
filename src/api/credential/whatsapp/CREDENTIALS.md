# 🔐 Persistência de Credenciais do WhatsApp Web

## 📋 Como Funciona

O WhatsApp Web usa a estratégia `LocalAuth` que salva automaticamente as credenciais de autenticação no diretório `.wwebjs_auth/` após a primeira autenticação bem-sucedida.

## 💾 Localização das Credenciais

```
./.wwebjs_auth/
├── supersquad-whatsapp/
│   ├── session.data
│   └── session.data.json
```

## 🔄 Fluxo de Autenticação

### Primeira Execução
1. 📱 O WhatsApp Web gera um QR Code
2. 📲 Você escaneia o QR Code com seu WhatsApp
3. ✅ Autenticação bem-sucedida
4. 💾 Credenciais são salvas automaticamente em `.wwebjs_auth/`

### Execuções Seguintes
1. 🔍 O sistema verifica se existem credenciais salvas
2. ✅ Se existem, conecta automaticamente sem QR Code
3. 📞 WhatsApp Web fica pronto para uso imediatamente

## 🛠️ Endpoints de Gerenciamento

### Verificar Status das Credenciais
```bash
GET /whatsapp/auth/status
```

**Resposta:**
```json
{
  "hasStoredAuth": true,
  "authFiles": ["session.data", "session.data.json"],
  "authPath": "./.wwebjs_auth"
}
```

### Limpar Credenciais (Forçar Nova Autenticação)
```bash
DELETE /whatsapp/auth/clear
```

**Resposta:**
```json
{
  "success": true,
  "message": "Credenciais removidas e cliente reinicializado!"
}
```

## 🚨 Quando Limpar as Credenciais

- ❌ Problemas de conexão persistentes
- 🔄 Mudança de dispositivo WhatsApp
- 🛡️ Suspeita de comprometimento
- 🔧 Reset completo do sistema

## 📝 Exemplo de Uso

### Verificar se está autenticado
```bash
curl http://localhost:3001/whatsapp/status
```

### Verificar credenciais salvas
```bash
curl http://localhost:3001/whatsapp/auth/status
```

### Limpar credenciais (forçar novo QR Code)
```bash
curl -X DELETE http://localhost:3001/whatsapp/auth/clear
```

## 🔧 Configuração Avançada

O sistema está configurado com:

```typescript
authStrategy: new LocalAuth({
  clientId: 'supersquad-whatsapp',
  dataPath: './.wwebjs_auth',
})
```

- **clientId**: Identificador único para esta instância
- **dataPath**: Diretório onde as credenciais são salvas

## 🛡️ Segurança

- 🔒 As credenciais são criptografadas localmente
- 📁 O diretório `.wwebjs_auth/` deve ser protegido
- 🚫 Não compartilhe as credenciais entre diferentes instâncias
- 🔄 Recomenda-se limpar credenciais periodicamente

## 🐛 Solução de Problemas

### Credenciais não são salvas
1. Verifique permissões do diretório `.wwebjs_auth/`
2. Execute `GET /whatsapp/auth/status` para verificar
3. Se necessário, limpe e reautentique

### Erro de autenticação
1. Execute `DELETE /whatsapp/auth/clear`
2. Aguarde o novo QR Code
3. Escaneie novamente

### Reconexão automática
O sistema tenta reconectar automaticamente em caso de desconexão, mantendo as credenciais salvas.

## 📊 Monitoramento

Use os endpoints para monitorar:
- `GET /whatsapp/status` - Status geral
- `GET /whatsapp/auth/status` - Status das credenciais
- `GET /whatsapp/health` - Health check

---

**💡 Dica**: Após a primeira autenticação, o WhatsApp Web conectará automaticamente nas próximas execuções, eliminando a necessidade de escanear o QR Code novamente! 