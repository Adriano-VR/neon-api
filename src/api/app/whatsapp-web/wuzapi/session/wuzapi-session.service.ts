import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { AxiosError } from 'axios';
import { WuzapiApiService } from '../services/wuzapi-api.service';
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

/**
 * 🎯 Service para operações de sessão do WuzAPI
 * 
 * Gerencia conexão, desconexão, status da sessão e configurações
 * relacionadas à sessão do WhatsApp.
 */
@Injectable()
export class WuzapiSessionService {
    private readonly logger = new Logger(WuzapiSessionService.name);

    constructor(private readonly wuzapiApiService: WuzapiApiService) { }

    /**
     * Conecta ao servidor WhatsApp
     */
    async connect(userToken: string, connectData: ConnectRequest): Promise<WuzapiResponse<ConnectResponse>> {
        this.logger.log('Conectando ao servidor WhatsApp');

        this.wuzapiApiService.setAuthToken(userToken);

        try {
            const response = await this.wuzapiApiService.post<WuzapiResponse<ConnectResponse>>('/session/connect', connectData);
            this.logger.log('Conectado ao WhatsApp com sucesso');
            return response;
        } catch (error) {

            if (error instanceof AxiosError) {

                if (error.response?.status === 500 && error.response?.data?.error === 'already connected') {

                    throw new InternalServerErrorException(error.response?.data?.error);
                }

            }


            throw error;
        } finally {
            this.wuzapiApiService.clearAuthToken();
        }
    }

    /**
     * Desconecta do servidor WhatsApp
     */
    async disconnect(userToken: string): Promise<WuzapiResponse<{ Details: string }>> {
        this.logger.log('Desconectando do servidor WhatsApp');

        this.wuzapiApiService.setAuthToken(userToken);

        try {
            const response = await this.wuzapiApiService.post<WuzapiResponse<{ Details: string }>>('/session/disconnect');
            this.logger.log('Desconectado do WhatsApp com sucesso');
            return response;
        } finally {
            this.wuzapiApiService.clearAuthToken();
        }
    }

    /**
     * Faz logout do WhatsApp
     */
    async logout(userToken: string): Promise<WuzapiResponse<{ Details: string }>> {
        this.logger.log('Fazendo logout do WhatsApp');

        this.wuzapiApiService.setAuthToken(userToken);

        try {
            const response = await this.wuzapiApiService.post<WuzapiResponse<{ Details: string }>>('/session/logout');
            this.logger.log('Logout realizado com sucesso');
            return response;
        } finally {
            this.wuzapiApiService.clearAuthToken();
        }
    }

    /**
     * Obtém status da conexão e sessão
     */
    async getStatus(userToken: string): Promise<WuzapiResponse<SessionStatusResponse>> {
        this.logger.log('Verificando status da sessão');

        this.wuzapiApiService.setAuthToken(userToken);

        try {
            const response = await this.wuzapiApiService.get<WuzapiResponse<SessionStatusResponse>>('/session/status');
            this.logger.log(`Status: Connected=${response.data?.connected}, LoggedIn=${response.data?.loggedIn}`);
            return response;
        } finally {
            this.wuzapiApiService.clearAuthToken();
        }
    }

    /**
     * Obtém código de pareamento por telefone
     */
    async getPairPhone(userToken: string, pairData: PairphoneRequest): Promise<WuzapiResponse<PairphoneResponse>> {
        this.logger.log(`Obtendo código de pareamento para: ${pairData.Phone}`);

        this.wuzapiApiService.setAuthToken(userToken);

        try {
            const response = await this.wuzapiApiService.post<WuzapiResponse<PairphoneResponse>>('/session/pairphone', pairData);
            this.logger.log('Código de pareamento obtido com sucesso');
            return response;
        } finally {
            this.wuzapiApiService.clearAuthToken();
        }
    }

    /**
     * Obtém QR Code para escaneamento
     */
    async getQrCode(userToken: string): Promise<WuzapiResponse<QrCodeResponse>> {
        this.logger.log('Obtendo QR Code para escaneamento');

        this.wuzapiApiService.setAuthToken(userToken);

        try {
            const response = await this.wuzapiApiService.get<WuzapiResponse<QrCodeResponse>>('/session/qr');
            this.logger.log('QR Code obtido com sucesso');
            return response;
        } finally {
            this.wuzapiApiService.clearAuthToken();
        }
    }

    /**
     * Configura proxy para a sessão
     */
    async setProxy(userToken: string, proxyConfig: ProxyConfigRequest): Promise<WuzapiResponse<{
        Details: string;
        ProxyURL: string;
    }>> {
        this.logger.log(`Configurando proxy: ${proxyConfig.proxy_url}`);

        this.wuzapiApiService.setAuthToken(userToken);

        try {
            const response = await this.wuzapiApiService.post<WuzapiResponse<{
                Details: string;
                ProxyURL: string;
            }>>('/session/proxy', proxyConfig);
            this.logger.log('Proxy configurado com sucesso');
            return response;
        } finally {
            this.wuzapiApiService.clearAuthToken();
        }
    }

    /**
     * Configura armazenamento S3
     */
    async setS3Config(userToken: string, s3Config: S3ConfigRequest): Promise<WuzapiResponse<{
        Details: string;
        Enabled: boolean;
    }>> {
        this.logger.log(`Configurando S3: enabled=${s3Config.enabled}`);

        this.wuzapiApiService.setAuthToken(userToken);

        try {
            const response = await this.wuzapiApiService.post<WuzapiResponse<{
                Details: string;
                Enabled: boolean;
            }>>('/session/s3/config', s3Config);
            this.logger.log('Configuração S3 salva com sucesso');
            return response;
        } finally {
            this.wuzapiApiService.clearAuthToken();
        }
    }

    /**
     * Obtém configuração S3 atual
     */
    async getS3Config(userToken: string): Promise<WuzapiResponse<S3ConfigResponse>> {
        this.logger.log('Obtendo configuração S3 atual');

        this.wuzapiApiService.setAuthToken(userToken);

        try {
            const response = await this.wuzapiApiService.get<WuzapiResponse<S3ConfigResponse>>('/session/s3/config');
            this.logger.log('Configuração S3 obtida com sucesso');
            return response;
        } finally {
            this.wuzapiApiService.clearAuthToken();
        }
    }

    /**
     * Remove configuração S3
     */
    async deleteS3Config(userToken: string): Promise<WuzapiResponse<{ Details: string }>> {
        this.logger.log('Removendo configuração S3');

        this.wuzapiApiService.setAuthToken(userToken);

        try {
            const response = await this.wuzapiApiService.delete<WuzapiResponse<{ Details: string }>>('/session/s3/config');
            this.logger.log('Configuração S3 removida com sucesso');
            return response;
        } finally {
            this.wuzapiApiService.clearAuthToken();
        }
    }

    /**
     * Testa conexão S3
     */
    async testS3Connection(userToken: string): Promise<WuzapiResponse<{
        Details: string;
        Bucket: string;
        Region: string;
    }>> {
        this.logger.log('Testando conexão S3');

        this.wuzapiApiService.setAuthToken(userToken);

        try {
            const response = await this.wuzapiApiService.post<WuzapiResponse<{
                Details: string;
                Bucket: string;
                Region: string;
            }>>('/session/s3/test');
            this.logger.log('Teste de conexão S3 realizado com sucesso');
            return response;
        } finally {
            this.wuzapiApiService.clearAuthToken();
        }
    }
}