import { AuthStrategy } from 'whatsapp-web.js';

interface WhatsAppSessionData {
  client_id: string;
  session_data: any;
  is_active: boolean;
  last_used: Date;
}

export class SupabaseAuthStrategy implements AuthStrategy {
  private clientId: string;
  private rustApiUrl: string;

  constructor(clientId: string = 'supersquad-whatsapp') {
    this.clientId = clientId;
    this.rustApiUrl = process.env.RUST_API_URL || 'http://localhost:8080';
  }

  async setup() {
    console.log('🔧 Configurando estratégia de autenticação Supabase...');
  }

  async beforeBrowserInitialized() {
    console.log('🌐 Antes da inicialização do navegador...');
  }

  async afterBrowserInitialized() {
    console.log('🌐 Após inicialização do navegador...');
  }

  async beforeAuth() {
    console.log('🔐 Iniciando autenticação via Supabase...');
  }

  async afterAuth() {
    console.log('✅ Autenticação concluída, salvando no Supabase...');
  }

  async onAuthenticationNeeded() {
    console.log('📱 Autenticação necessária - QR Code será gerado...');
    return { failed: false };
  }

  async onAuthSuccess() {
    console.log('🎉 Autenticação bem-sucedida!');
    return { failed: false };
  }

  async onAuthFailure() {
    console.log('❌ Falha na autenticação');
    return { failed: true };
  }

  async onDisconnected() {
    console.log('🔌 Cliente desconectado');
    return { failed: false };
  }

  async getAuthEventPayload() {
    return {};
  }

  async afterAuthReady() {
    console.log('✅ Cliente autenticado e pronto!');
  }

  async disconnect() {
    console.log('🔌 Desconectando cliente...');
  }

  async destroy() {
    console.log('🗑️ Destruindo cliente...');
  }

  async logout() {
    console.log('🚪 Fazendo logout...');
    await this.clearAuthInfo();
  }

  async getAuthInfo(): Promise<any> {
    try {
      console.log('📥 Buscando credenciais do Supabase...');

      const response = await fetch(
        `${this.rustApiUrl}/api/whatsapp/session/${this.clientId}`,
      );

      if (response.ok) {
        const data = await response.json();
        console.log('✅ Credenciais encontradas no Supabase!');
        return data.session_data;
      } else if (response.status === 404) {
        console.log('📭 Nenhuma credencial encontrada no Supabase');
        return null;
      } else {
        console.log('❌ Erro ao buscar credenciais:', response.statusText);
        return null;
      }
    } catch (error) {
      console.log('❌ Erro ao conectar com Rust API:', error);
      return null;
    }
  }

  async setAuthInfo(authInfo: any): Promise<void> {
    try {
      console.log('💾 Salvando credenciais no Supabase...');

      const sessionData: WhatsAppSessionData = {
        client_id: this.clientId,
        session_data: authInfo,
        is_active: true,
        last_used: new Date(),
      };

      const response = await fetch(`${this.rustApiUrl}/api/whatsapp/session`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(sessionData),
      });

      if (response.ok) {
        console.log('✅ Credenciais salvas no Supabase com sucesso!');
      } else {
        console.log('❌ Erro ao salvar credenciais:', response.statusText);
      }
    } catch (error) {
      console.log('❌ Erro ao salvar credenciais no Supabase:', error);
    }
  }

  async clearAuthInfo(): Promise<void> {
    try {
      console.log('🗑️ Removendo credenciais do Supabase...');

      const response = await fetch(
        `${this.rustApiUrl}/api/whatsapp/session/${this.clientId}`,
        {
          method: 'DELETE',
        },
      );

      if (response.ok) {
        console.log('✅ Credenciais removidas do Supabase!');
      } else {
        console.log('❌ Erro ao remover credenciais:', response.statusText);
      }
    } catch (error) {
      console.log('❌ Erro ao remover credenciais do Supabase:', error);
    }
  }

  async isAuthenticated(): Promise<boolean> {
    try {
      const authInfo = await this.getAuthInfo();
      return authInfo !== null;
    } catch (error) {
      console.log('❌ Erro ao verificar autenticação:', error);
      return false;
    }
  }
}
