"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var EmailService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const axios_1 = require("axios");
let EmailService = EmailService_1 = class EmailService {
    constructor(configService) {
        this.configService = configService;
        this.logger = new common_1.Logger(EmailService_1.name);
        this.brevoApiKey = this.configService.get('BREVO_API_KEY') || '';
        this.senderEmail =
            this.configService.get('BREVO_SENDER_EMAIL') ||
                'noreply@supersquad.app';
        this.senderName =
            this.configService.get('BREVO_SENDER_NAME') || 'Supersquad';
        this.frontendUrl =
            this.configService.get('FRONTEND_URL') || 'http://localhost:3000';
        this.logger.log(`🔑 [EmailService] Brevo API Key configurada: ${this.brevoApiKey ? 'SIM' : 'NÃO'}`);
        this.logger.log(`📧 [EmailService] Sender Email: ${this.senderEmail}`);
    }
    sendWorkspaceInvite(inviteData) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b;
            try {
                this.logger.log(`📧 [EmailService] Enviando convite para: ${inviteData.email}`);
                this.logger.log(`🏢 [EmailService] Workspace: ${inviteData.workspaceName}`);
                this.logger.log(`👤 [EmailService] Convidado por: ${inviteData.inviterName}`);
                const inviteUrl = `${this.frontendUrl}/workspaces/invite?token=${inviteData.inviteUrl}`;
                if (!this.brevoApiKey) {
                    this.logger.warn('⚠️ [EmailService] Chave API Brevo não configurada - simulando envio');
                    this.logger.log(`📧 [EmailService] Email seria enviado para: ${inviteData.email}`);
                    this.logger.log(`🔗 [EmailService] Link do convite: ${inviteUrl}`);
                    return true;
                }
                const emailData = {
                    sender: {
                        name: this.senderName,
                        email: this.senderEmail,
                    },
                    to: [
                        {
                            email: inviteData.email,
                            name: inviteData.email.split('@')[0],
                        },
                    ],
                    subject: `Convite Supersquad - ${inviteData.workspaceName}`,
                    htmlContent: this.generateInviteEmailHtml(inviteData, inviteUrl),
                    textContent: this.generateInviteEmailText(inviteData, inviteUrl),
                    headers: {
                        'X-Workspace-Invite': 'true',
                        'X-Workspace-Name': inviteData.workspaceName,
                        'X-Invite-Role': inviteData.role,
                    },
                    params: {
                        workspaceName: inviteData.workspaceName,
                        inviterName: inviteData.inviterName,
                        inviteUrl: inviteUrl,
                        role: this.getRoleText(inviteData.role),
                        message: inviteData.message || '',
                    },
                };
                this.logger.log('📤 [EmailService] Enviando email via Brevo API REST...');
                const response = yield axios_1.default.post('https://api.brevo.com/v3/smtp/email', emailData, {
                    headers: {
                        'api-key': this.brevoApiKey,
                        'Content-Type': 'application/json',
                    },
                });
                this.logger.log('✅ [EmailService] Email enviado com sucesso!');
                this.logger.log(`📬 [EmailService] Response status: ${response.status}`);
                this.logger.log(`📬 [EmailService] Message ID: ${((_a = response.data) === null || _a === void 0 ? void 0 : _a.messageId) || 'N/A'}`);
                return true;
            }
            catch (error) {
                this.logger.error(`❌ [EmailService] Erro ao enviar email: ${error.message}`);
                if ((_b = error.response) === null || _b === void 0 ? void 0 : _b.data) {
                    this.logger.error(`🔍 [EmailService] Detalhes da API Brevo:`, error.response.data);
                }
                return false;
            }
        });
    }
    generateInviteEmailHtml(inviteData, inviteUrl) {
        const roleText = this.getRoleText(inviteData.role);
        return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Convite Supersquad</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      line-height: 1.6;
      color: #333;
      margin: 0;
      padding: 0;
      background-color: #f8fafc;
    }
    .container {
      max-width: 600px;
      margin: 0 auto;
      background: white;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    }
    .header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 40px 30px;
      text-align: center;
    }
    .logo {
      font-size: 28px;
      font-weight: 700;
      margin-bottom: 8px;
    }
    .header-title {
      font-size: 20px;
      font-weight: 600;
      opacity: 0.95;
    }
    .content {
      padding: 40px 30px;
    }
    .greeting {
      font-size: 18px;
      font-weight: 600;
      margin-bottom: 24px;
      color: #2d3748;
    }
    .invitation-text {
      font-size: 16px;
      margin-bottom: 24px;
      color: #4a5568;
    }
    .workspace-card {
      background: linear-gradient(135deg, #f7fafc 0%, #edf2f7 100%);
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 24px;
      margin: 24px 0;
      text-align: center;
    }
    .workspace-name {
      font-size: 20px;
      font-weight: 700;
      color: #2d3748;
      margin-bottom: 12px;
    }
    .role-badge {
      display: inline-block;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 6px 12px;
      border-radius: 16px;
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .message-box {
      background-color: #f0f9ff;
      border-left: 4px solid #0ea5e9;
      padding: 16px;
      margin: 24px 0;
      border-radius: 0 6px 6px 0;
    }
    .message-label {
      font-weight: 600;
      color: #0369a1;
      margin-bottom: 6px;
      font-size: 14px;
    }
    .message-text {
      color: #0c4a6e;
      font-style: italic;
      margin: 0;
    }
    .cta-container {
      text-align: center;
      margin: 32px 0;
    }
    .cta-button {
      display: inline-block;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white !important;
      text-decoration: none;
      padding: 14px 28px;
      border-radius: 8px;
      font-weight: 600;
      font-size: 16px;
      box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
    }
    .alternative-link {
      background-color: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      padding: 16px;
      margin: 24px 0;
      font-size: 14px;
      color: #64748b;
    }
    .alternative-link a {
      color: #667eea;
      word-break: break-all;
      text-decoration: none;
    }
    .warning {
      background-color: #fef3c7;
      border: 1px solid #f59e0b;
      border-radius: 6px;
      padding: 12px;
      margin: 24px 0;
      font-size: 14px;
      color: #92400e;
    }
    .footer {
      background-color: #f8fafc;
      padding: 24px 30px;
      text-align: center;
      border-top: 1px solid #e2e8f0;
    }
    .footer-logo {
      font-size: 16px;
      font-weight: 600;
      color: #4a5568;
      margin-bottom: 8px;
    }
    .footer-text {
      font-size: 12px;
      color: #64748b;
      margin: 4px 0;
    }
    @media only screen and (max-width: 600px) {
      .container { margin: 10px; }
      .header { padding: 30px 20px; }
      .content { padding: 30px 20px; }
      .footer { padding: 20px; }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="logo">🚀 Supersquad</div>
      <div class="header-title">Você foi convidado!</div>
    </div>
    
    <div class="content">
      <div class="greeting">Olá! 👋</div>
      
      <div class="invitation-text">
        <strong>${inviteData.inviterName}</strong> convidou você para participar de um workspace no Supersquad e colaborar em projetos incríveis.
      </div>
      
      <div class="workspace-card">
        <div class="workspace-name">🏢 ${inviteData.workspaceName}</div>
        <div style="margin: 12px 0;">
          Você será adicionado como: <span class="role-badge">${roleText}</span>
        </div>
      </div>
      
      ${inviteData.message
            ? `
      <div class="message-box">
        <div class="message-label">💬 Mensagem pessoal:</div>
        <div class="message-text">"${inviteData.message}"</div>
      </div>
      `
            : ''}
      
      <div style="margin: 24px 0; color: #4a5568;">
        Para aceitar o convite e começar a colaborar, clique no botão abaixo:
      </div>
      
      <div class="cta-container">
        <a href="${inviteUrl}" class="cta-button">✨ Aceitar Convite</a>
      </div>
      
      <div class="alternative-link">
        <strong>Problemas com o botão?</strong><br>
        Copie e cole este link no seu navegador:<br>
        <a href="${inviteUrl}">${inviteUrl}</a>
      </div>
      
      <div class="warning">
        ⏰ <strong>Importante:</strong> Este convite expira em 7 dias. Não perca a oportunidade!
      </div>
    </div>
    
    <div class="footer">
      <div class="footer-logo">Supersquad</div>
      <div class="footer-text">Plataforma de colaboração e automação inteligente</div>
      <div class="footer-text">Se você não esperava este convite, pode ignorá-lo com segurança.</div>
    </div>
  </div>
</body>
</html>`;
    }
    generateInviteEmailText(inviteData, inviteUrl) {
        const roleText = this.getRoleText(inviteData.role);
        return `
SUPERSQUAD - CONVITE

Olá!

${inviteData.inviterName} convidou você para participar do workspace "${inviteData.workspaceName}".

Sua função: ${roleText}

${inviteData.message
            ? `Mensagem: "${inviteData.message}"

`
            : ''}Para aceitar o convite, acesse:
${inviteUrl}

Este convite expira em 7 dias.

---
Supersquad
    `.trim();
    }
    getRoleText(role) {
        switch (role) {
            case 'ADMIN':
                return 'Administrador';
            case 'EDITOR':
                return 'Editor';
            case 'VIEWER':
                return 'Visualizador';
            default:
                return role;
        }
    }
};
exports.EmailService = EmailService;
exports.EmailService = EmailService = EmailService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], EmailService);
//# sourceMappingURL=email.service.js.map