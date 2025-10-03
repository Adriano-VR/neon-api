import { Injectable, Logger } from '@nestjs/common';
import { WuzapiApiService } from '../services/wuzapi-api.service';
import {
    NewsletterListResponse,
    WuzapiResponse,
} from '../types/wuzapi.types';

/**
 * 🎯 Service para operações de newsletter do WuzAPI
 * 
 * Gerencia listagem de newsletters inscritos do WhatsApp.
 */
@Injectable()
export class WuzapiNewsletterService {
    private readonly logger = new Logger(WuzapiNewsletterService.name);

    constructor(private readonly wuzapiApiService: WuzapiApiService) { }

    /**
     * Lista newsletters inscritos
     */
    async listNewsletters(userToken: string): Promise<WuzapiResponse<NewsletterListResponse>> {
        this.logger.log('Listando newsletters inscritos');

        this.wuzapiApiService.setAuthToken(userToken);

        try {
            const response = await this.wuzapiApiService.get<WuzapiResponse<NewsletterListResponse>>('/newsletter/list');
            this.logger.log(`Listados ${response.data?.Newsletter?.length || 0} newsletters`);
            return response;
        } finally {
            this.wuzapiApiService.clearAuthToken();
        }
    }
}