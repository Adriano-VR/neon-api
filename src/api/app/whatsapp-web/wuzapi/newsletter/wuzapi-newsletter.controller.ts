import { Controller, Get, Headers } from '@nestjs/common';
import { ApiHeader, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import {
    NewsletterListResponse,
    WuzapiResponse,
} from '../types/wuzapi.types';
import { WuzapiNewsletterService } from './wuzapi-newsletter.service';

/**
 * 🎯 Controller para operações de newsletter do WuzAPI
 * 
 * Gerencia listagem de newsletters inscritos do WhatsApp.
 */
@ApiTags('WuzAPI Newsletter')
@Controller('wuzapi/newsletter')
export class WuzapiNewsletterController {
    constructor(private readonly wuzapiNewsletterService: WuzapiNewsletterService) { }

    @Get('list')
    @ApiOperation({
        summary: 'Lista newsletters',
        description: 'Retorna lista completa de newsletters inscritos'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Lista de newsletters obtida com sucesso',
    })
    async listNewsletters(
        @Headers('token') userToken: string
    ): Promise<WuzapiResponse<NewsletterListResponse>> {
        return this.wuzapiNewsletterService.listNewsletters(userToken);
    }
}