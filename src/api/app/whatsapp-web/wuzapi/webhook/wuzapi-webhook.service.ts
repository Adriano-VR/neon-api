import { Injectable, Logger } from '@nestjs/common';
import { WuzapiApiService } from '../services/wuzapi-api.service';
import {
    WebhookResponse,
    WebhookSetRequest,
    WebhookUpdateRequest,
    WuzapiResponse,
} from '../types/wuzapi.types';

/**
 * 🎯 Service para operações de webhook do WuzAPI
 * 
 * Gerencia configuração de webhooks para receber eventos do WhatsApp
 * como mensagens, presença, histórico, etc.
 */
@Injectable()
export class WuzapiWebhookService {
    private readonly logger = new Logger(WuzapiWebhookService.name);

    constructor(private readonly wuzapiApiService: WuzapiApiService) { }

    /**
     * Obtém webhook configurado
     */
    async getWebhook(userToken: string): Promise<WuzapiResponse<WebhookResponse>> {
        this.logger.log('Obtendo webhook configurado');

        this.wuzapiApiService.setAuthToken(userToken);

        try {
            const response = await this.wuzapiApiService.get<WuzapiResponse<WebhookResponse>>('/webhook');
            this.logger.log('Webhook obtido com sucesso');
            return response;
        } finally {
            this.wuzapiApiService.clearAuthToken();
        }
    }

    /**
     * Configura webhook
     */
    async setWebhook(userToken: string, webhookData: WebhookSetRequest): Promise<WuzapiResponse<{
        WebhookURL: string;
        Events: string[];
    }>> {
        this.logger.log(`Configurando webhook: ${webhookData.webhook}`);

        this.wuzapiApiService.setAuthToken(userToken);

        try {
            const response = await this.wuzapiApiService.post<WuzapiResponse<{
                WebhookURL: string;
                Events: string[];
            }>>('/webhook', webhookData);
            this.logger.log('Webhook configurado com sucesso');
            return response;
        } finally {
            this.wuzapiApiService.clearAuthToken();
        }
    }

    /**
     * Atualiza webhook
     */
    async updateWebhook(userToken: string, webhookData: WebhookUpdateRequest): Promise<WuzapiResponse<{
        WebhookURL: string;
        Events: string[];
        active: boolean;
    }>> {
        this.logger.log(`Atualizando webhook: ${webhookData.webhook}`);

        this.wuzapiApiService.setAuthToken(userToken);

        try {
            const response = await this.wuzapiApiService.put<WuzapiResponse<{
                WebhookURL: string;
                Events: string[];
                active: boolean;
            }>>('/webhook', webhookData);
            this.logger.log('Webhook atualizado com sucesso');
            return response;
        } finally {
            this.wuzapiApiService.clearAuthToken();
        }
    }

    /**
     * Remove webhook
     */
    async deleteWebhook(userToken: string): Promise<WuzapiResponse<{
        Details: string;
    }>> {
        this.logger.log('Removendo webhook');

        this.wuzapiApiService.setAuthToken(userToken);

        try {
            const response = await this.wuzapiApiService.delete<WuzapiResponse<{
                Details: string;
            }>>('/webhook');
            this.logger.log('Webhook removido com sucesso');
            return response;
        } finally {
            this.wuzapiApiService.clearAuthToken();
        }
    }
}