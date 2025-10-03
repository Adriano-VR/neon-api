import { Injectable, Logger } from '@nestjs/common';
import { WuzapiApiService } from './services/wuzapi-api.service';

/**
 * 🎯 Service principal para WuzAPI
 *
 * Este service centraliza todas as operações do WuzAPI,
 * incluindo processamento de webhooks e coordenação entre
 * os diferentes módulos (admin, session, webhook, user, chat, group).
 */
@Injectable()
export class WuzapiService {
    private readonly logger = new Logger(WuzapiService.name);

    constructor(private readonly wuzapiApiService: WuzapiApiService) { }

    /**
     * Obtém a instância do service de API para uso direto
     */
    getApiService(): WuzapiApiService {
        return this.wuzapiApiService;
    }

    /**
     * Verifica se a URL do WuzAPI está configurada
     */
    isConfigured(): boolean {
        try {
            const baseUrl = this.wuzapiApiService.getAxiosInstance().defaults.baseURL;
            return !!baseUrl;
        } catch (error) {
            this.logger.error('Erro ao verificar configuração do WuzAPI:', error);
            return false;
        }
    }

    /**
     * Obtém informações sobre a configuração atual
     */
    getConfiguration(): { baseUrl: string; configured: boolean } {
        try {
            const baseUrl = this.wuzapiApiService.getAxiosInstance().defaults.baseURL || '';
            return {
                baseUrl,
                configured: !!baseUrl
            };
        } catch (error) {
            this.logger.error('Erro ao obter configuração do WuzAPI:', error);
            return {
                baseUrl: '',
                configured: false
            };
        }
    }
}
