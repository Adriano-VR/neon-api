"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SupabaseAuthStrategy = void 0;
class SupabaseAuthStrategy {
    constructor(clientId = 'supersquad-whatsapp') {
        this.clientId = clientId;
        this.rustApiUrl = process.env.RUST_API_URL || 'http://localhost:8080';
    }
    setup() {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔧 Configurando estratégia de autenticação Supabase...');
        });
    }
    beforeBrowserInitialized() {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🌐 Antes da inicialização do navegador...');
        });
    }
    afterBrowserInitialized() {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🌐 Após inicialização do navegador...');
        });
    }
    beforeAuth() {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔐 Iniciando autenticação via Supabase...');
        });
    }
    afterAuth() {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('✅ Autenticação concluída, salvando no Supabase...');
        });
    }
    onAuthenticationNeeded() {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('📱 Autenticação necessária - QR Code será gerado...');
            return { failed: false };
        });
    }
    onAuthSuccess() {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🎉 Autenticação bem-sucedida!');
            return { failed: false };
        });
    }
    onAuthFailure() {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('❌ Falha na autenticação');
            return { failed: true };
        });
    }
    onDisconnected() {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔌 Cliente desconectado');
            return { failed: false };
        });
    }
    getAuthEventPayload() {
        return __awaiter(this, void 0, void 0, function* () {
            return {};
        });
    }
    afterAuthReady() {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('✅ Cliente autenticado e pronto!');
        });
    }
    disconnect() {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔌 Desconectando cliente...');
        });
    }
    destroy() {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🗑️ Destruindo cliente...');
        });
    }
    logout() {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🚪 Fazendo logout...');
            yield this.clearAuthInfo();
        });
    }
    getAuthInfo() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('📥 Buscando credenciais do Supabase...');
                const response = yield fetch(`${this.rustApiUrl}/api/whatsapp/session/${this.clientId}`);
                if (response.ok) {
                    const data = yield response.json();
                    console.log('✅ Credenciais encontradas no Supabase!');
                    return data.session_data;
                }
                else if (response.status === 404) {
                    console.log('📭 Nenhuma credencial encontrada no Supabase');
                    return null;
                }
                else {
                    console.log('❌ Erro ao buscar credenciais:', response.statusText);
                    return null;
                }
            }
            catch (error) {
                console.log('❌ Erro ao conectar com Rust API:', error);
                return null;
            }
        });
    }
    setAuthInfo(authInfo) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('💾 Salvando credenciais no Supabase...');
                const sessionData = {
                    client_id: this.clientId,
                    session_data: authInfo,
                    is_active: true,
                    last_used: new Date(),
                };
                const response = yield fetch(`${this.rustApiUrl}/api/whatsapp/session`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(sessionData),
                });
                if (response.ok) {
                    console.log('✅ Credenciais salvas no Supabase com sucesso!');
                }
                else {
                    console.log('❌ Erro ao salvar credenciais:', response.statusText);
                }
            }
            catch (error) {
                console.log('❌ Erro ao salvar credenciais no Supabase:', error);
            }
        });
    }
    clearAuthInfo() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('🗑️ Removendo credenciais do Supabase...');
                const response = yield fetch(`${this.rustApiUrl}/api/whatsapp/session/${this.clientId}`, {
                    method: 'DELETE',
                });
                if (response.ok) {
                    console.log('✅ Credenciais removidas do Supabase!');
                }
                else {
                    console.log('❌ Erro ao remover credenciais:', response.statusText);
                }
            }
            catch (error) {
                console.log('❌ Erro ao remover credenciais do Supabase:', error);
            }
        });
    }
    isAuthenticated() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const authInfo = yield this.getAuthInfo();
                return authInfo !== null;
            }
            catch (error) {
                console.log('❌ Erro ao verificar autenticação:', error);
                return false;
            }
        });
    }
}
exports.SupabaseAuthStrategy = SupabaseAuthStrategy;
//# sourceMappingURL=supabase-auth.strategy.js.map