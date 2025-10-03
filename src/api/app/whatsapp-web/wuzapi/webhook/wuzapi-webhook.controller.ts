import { Body, Controller, Delete, Get, Headers, Post, Put } from '@nestjs/common';
import { ApiHeader, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import {
    WebhookResponse,
    WebhookSetRequest,
    WebhookUpdateRequest,
    WuzapiResponse,
} from '../types/wuzapi.types';
import { WuzapiWebhookService } from './wuzapi-webhook.service';

/**
 * 🎯 Controller para operações de webhook do WuzAPI
 * 
 * Gerencia configuração de webhooks para receber eventos do WhatsApp
 * como mensagens, presença, histórico, etc.
 */
@ApiTags('WuzAPI Webhook')
@Controller('wuzapi/webhook')
export class WuzapiWebhookController {
    constructor(private readonly wuzapiWebhookService: WuzapiWebhookService) { }

    @Get()
    @ApiOperation({
        summary: 'Obtém webhook configurado',
        description: 'Retorna webhook configurado e eventos inscritos'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Webhook obtido com sucesso',
    })
    async getWebhook(
        @Headers('token') userToken: string
    ): Promise<WuzapiResponse<WebhookResponse>> {
        return this.wuzapiWebhookService.getWebhook(userToken);
    }

    @Post()
    @ApiOperation({
        summary: 'Configura webhook',
        description: 'Define webhook que será usado para POST de informações quando mensagens são recebidas'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Webhook configurado com sucesso'
    })
    async setWebhook(
        @Headers('token') userToken: string,
        @Body() webhookDto: WebhookSetRequest
    ): Promise<WuzapiResponse<{
        WebhookURL: string;
        Events: string[];
    }>> {
        return this.wuzapiWebhookService.setWebhook(userToken, webhookDto);
    }

    @Put()
    @ApiOperation({
        summary: 'Atualiza webhook',
        description: 'Atualiza URL do webhook, eventos e status de ativação'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Webhook atualizado com sucesso'
    })
    async updateWebhook(
        @Headers('token') userToken: string,
        @Body() webhookDto: WebhookUpdateRequest
    ): Promise<WuzapiResponse<{
        WebhookURL: string;
        Events: string[];
        active: boolean;
    }>> {
        return this.wuzapiWebhookService.updateWebhook(userToken, webhookDto);
    }

    @Delete()
    @ApiOperation({
        summary: 'Remove webhook',
        description: 'Remove webhook configurado e limpa eventos do usuário'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Webhook removido com sucesso'
    })
    async deleteWebhook(
        @Headers('token') userToken: string
    ): Promise<WuzapiResponse<{
        Details: string;
    }>> {
        return this.wuzapiWebhookService.deleteWebhook(userToken);
    }
}