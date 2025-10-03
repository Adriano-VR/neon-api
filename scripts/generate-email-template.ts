#!/usr/bin/env tsx

import { EmailService } from '../src/services/email.service';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';

async function generateEmailTemplate() {
  console.log('📧 [GenerateTemplate] Gerando template de email...');

  try {
    // Configurar serviços
    const configService = new ConfigService();
    const emailService = new EmailService(configService);

    // Dados de exemplo para o template
    const sampleData = {
      email: 'usuario@exemplo.com',
      workspaceName: 'Supersquad - Inovação & Tecnologia',
      inviterName: 'Marco Silva',
      inviteUrl: 'abc123-def456-ghi789',
      role: 'admin',
      message: 'Estou muito animado para trabalhar com você neste projeto incrível! Sua expertise será fundamental para o sucesso da nossa equipe. Vamos revolucionar o mercado juntos! 🚀',
    };

    // Gerar HTML do template
    const htmlContent = (emailService as any).generateInviteEmailHtml(sampleData, `http://localhost:3000/workspaces/invite?token=${sampleData.inviteUrl}`);
    const textContent = (emailService as any).generateInviteEmailText(sampleData, `http://localhost:3000/workspaces/invite?token=${sampleData.inviteUrl}`);

    // Salvar HTML
    const htmlPath = path.join(__dirname, '../templates/workspace-invite.html');
    fs.mkdirSync(path.dirname(htmlPath), { recursive: true });
    fs.writeFileSync(htmlPath, htmlContent);

    // Salvar texto
    const textPath = path.join(__dirname, '../templates/workspace-invite.txt');
    fs.writeFileSync(textPath, textContent);

    console.log('✅ [GenerateTemplate] Templates gerados:');
    console.log(`   • HTML: ${htmlPath}`);
    console.log(`   • Texto: ${textPath}`);

    // Criar um arquivo de demonstração
    const demoHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Demonstração - Template de Convite Supersquad</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 20px; background: #f5f5f5; }
    .demo-header { background: #333; color: white; padding: 20px; text-align: center; margin-bottom: 20px; }
    .demo-content { background: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
    .demo-info { background: #e3f2fd; padding: 15px; margin-bottom: 20px; border-radius: 6px; }
  </style>
</head>
<body>
  <div class="demo-header">
    <h1>🚀 Supersquad - Template de Email</h1>
    <p>Demonstração do template profissional de convite para workspace</p>
  </div>
  
  <div class="demo-content">
    <div class="demo-info">
      <h3>📧 Informações do Template</h3>
      <ul>
        <li><strong>Tipo:</strong> Convite para Workspace</li>
        <li><strong>Formato:</strong> HTML Responsivo + Texto Simples</li>
        <li><strong>Compatibilidade:</strong> Todos os principais clientes de email</li>
        <li><strong>Recursos:</strong> Gradientes, emojis, design moderno</li>
      </ul>
    </div>
    
    <h3>📱 Preview do Email:</h3>
    <div style="border: 2px solid #ddd; border-radius: 8px; overflow: hidden;">
      ${htmlContent}
    </div>
  </div>
</body>
</html>`;

    const demoPath = path.join(__dirname, '../templates/demo-workspace-invite.html');
    fs.writeFileSync(demoPath, demoHtml);

    console.log(`   • Demo: ${demoPath}`);
    console.log('\n🌐 [GenerateTemplate] Para visualizar o template, abra o arquivo demo no navegador!');

  } catch (error) {
    console.error('💥 [GenerateTemplate] Erro:', error);
  }
}

// Executar
generateEmailTemplate();
