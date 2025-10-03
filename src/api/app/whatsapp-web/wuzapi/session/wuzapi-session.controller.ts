import { Body, Controller, Delete, Get, Headers, Post } from '@nestjs/common';
import { ApiHeader, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import {
    ConnectRequest,
    ConnectResponse,
    PairphoneRequest,
    PairphoneResponse,
    ProxyConfigRequest,
    QrCodeResponse,
    S3ConfigRequest,
    S3ConfigResponse,
    SessionStatusResponse,
    WuzapiResponse,
} from '../types/wuzapi.types';
import { WuzapiSessionService } from './wuzapi-session.service';

/**
 * 🎯 Controller para operações de sessão do WuzAPI
 * 
 * Gerencia conexão, desconexão, status da sessão e configurações
 * relacionadas à sessão do WhatsApp.
 */
@ApiTags('WuzAPI Session')
@Controller('wuzapi/session')
export class WuzapiSessionController {
    constructor(private readonly wuzapiSessionService: WuzapiSessionService) { }

    @Post('connect')
    @ApiOperation({
        summary: 'Conecta ao WhatsApp',
        description: 'Inicia conexão com os servidores do WhatsApp. Se não há sessão anterior, gera QR code.'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Conectado com sucesso',
    })
    async connect(
        @Headers('token') userToken: string,
        @Body() connectDto: ConnectRequest
    ): Promise<WuzapiResponse<ConnectResponse>> {
        console.log('userToken', userToken);
        return this.wuzapiSessionService.connect(userToken, connectDto);
    }

    @Post('disconnect')
    @ApiOperation({
        summary: 'Desconecta do WhatsApp',
        description: 'Fecha conexão com os servidores do WhatsApp. A sessão não é terminada.'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Desconectado com sucesso'
    })
    async disconnect(
        @Headers('token') userToken: string
    ): Promise<WuzapiResponse<{ Details: string }>> {
        return this.wuzapiSessionService.disconnect(userToken);
    }

    @Post('logout')
    @ApiOperation({
        summary: 'Faz logout do WhatsApp',
        description: 'Fecha conexão e termina a sessão. Próxima conexão precisará de QR code.'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Logout realizado com sucesso'
    })
    async logout(
        @Headers('token') userToken: string
    ): Promise<WuzapiResponse<{ Details: string }>> {
        return this.wuzapiSessionService.logout(userToken);
    }

    @Get('status')
    @ApiOperation({
        summary: 'Status da sessão',
        description: 'Obtém status da conexão e sessão do WhatsApp'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Status obtido com sucesso',
    })
    async getStatus(
        @Headers('token') userToken: string
    ): Promise<WuzapiResponse<SessionStatusResponse>> {
        return this.wuzapiSessionService.getStatus(userToken);
    }

    @Post('pairphone')
    @ApiOperation({
        summary: 'Código de pareamento por telefone',
        description: 'Obtém código para pareamento por número de telefone em vez de QR code'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Código de pareamento obtido com sucesso',
    })
    async getPairPhone(
        @Headers('token') userToken: string,
        @Body() pairPhoneDto: PairphoneRequest
    ): Promise<WuzapiResponse<PairphoneResponse>> {
        return this.wuzapiSessionService.getPairPhone(userToken, pairPhoneDto);
    }

    @Get('qr')
    @ApiOperation({
        summary: 'QR Code para escaneamento',
        description: 'Obtém QR code se o usuário está conectado mas não logado'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'QR Code obtido com sucesso',
    })
    async getQrCode(
        @Headers('token') userToken: string
    ): Promise<WuzapiResponse<QrCodeResponse>> {
        return this.wuzapiSessionService.getQrCode(userToken);
    }

    @Post('proxy')
    @ApiOperation({
        summary: 'Configura proxy',
        description: 'Define ou desabilita configuração de proxy para o usuário'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Proxy configurado com sucesso'
    })
    async setProxy(
        @Headers('token') userToken: string,
        @Body() proxyDto: ProxyConfigRequest
    ): Promise<WuzapiResponse<{ Details: string; ProxyURL: string }>> {
        return this.wuzapiSessionService.setProxy(userToken, proxyDto);
    }

    @Post('s3/config')
    @ApiOperation({
        summary: 'Configura S3',
        description: 'Configura armazenamento S3 para arquivos de mídia do usuário'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Configuração S3 salva com sucesso'
    })
    async setS3Config(
        @Headers('token') userToken: string,
        @Body() s3ConfigDto: S3ConfigRequest
    ): Promise<WuzapiResponse<{ Details: string; Enabled: boolean }>> {
        return this.wuzapiSessionService.setS3Config(userToken, s3ConfigDto);
    }

    @Get('s3/config')
    @ApiOperation({
        summary: 'Obtém configuração S3',
        description: 'Retorna configuração S3 atual do usuário'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Configuração S3 obtida com sucesso',
    })
    async getS3Config(
        @Headers('token') userToken: string
    ): Promise<WuzapiResponse<S3ConfigResponse>> {
        return this.wuzapiSessionService.getS3Config(userToken);
    }

    @Delete('s3/config')
    @ApiOperation({
        summary: 'Remove configuração S3',
        description: 'Remove configuração S3 e reverte para entrega base64 padrão'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Configuração S3 removida com sucesso'
    })
    async deleteS3Config(
        @Headers('token') userToken: string
    ): Promise<WuzapiResponse<{ Details: string }>> {
        return this.wuzapiSessionService.deleteS3Config(userToken);
    }

    @Post('s3/test')
    @ApiOperation({
        summary: 'Testa conexão S3',
        description: 'Testa conexão S3 usando configuração atual'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Teste de conexão S3 realizado com sucesso'
    })
    async testS3Connection(
        @Headers('token') userToken: string
    ): Promise<WuzapiResponse<{ Details: string; Bucket: string; Region: string }>> {
        return this.wuzapiSessionService.testS3Connection(userToken);
    }
}