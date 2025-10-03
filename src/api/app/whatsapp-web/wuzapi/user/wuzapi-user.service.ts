import { Injectable, Logger } from '@nestjs/common';
import { WuzapiApiService } from '../services/wuzapi-api.service';
import {
    AvatarResponse,
    CheckAvatarRequest,
    CheckUserRequest,
    CheckUserResponse,
    ContactsResponse,
    UserInfoResponse,
    UserPresenceRequest,
    WuzapiResponse,
} from '../types/wuzapi.types';

/**
 * 🎯 Service para operações de usuário do WuzAPI
 * 
 * Gerencia informações de usuários, presença, avatares e contatos
 * do WhatsApp.
 */
@Injectable()
export class WuzapiUserService {
    private readonly logger = new Logger(WuzapiUserService.name);

    constructor(private readonly wuzapiApiService: WuzapiApiService) { }

    /**
     * Obtém informações sobre usuários do WhatsApp
     */
    async getUserInfo(userToken: string, checkData: CheckUserRequest): Promise<WuzapiResponse<UserInfoResponse>> {
        this.logger.log(`Obtendo informações de usuários: ${checkData.Phone.join(', ')}`);

        this.wuzapiApiService.setAuthToken(userToken);

        try {
            const response = await this.wuzapiApiService.post<WuzapiResponse<UserInfoResponse>>('/user/info', checkData);
            this.logger.log('Informações de usuários obtidas com sucesso');
            return response;
        } finally {
            this.wuzapiApiService.clearAuthToken();
        }
    }

    /**
     * Verifica se usuários têm WhatsApp
     */
    async checkUsers(userToken: string, checkData: CheckUserRequest): Promise<WuzapiResponse<CheckUserResponse>> {
        this.logger.log(`Verificando usuários: ${checkData.Phone.join(', ')}`);

        this.wuzapiApiService.setAuthToken(userToken);

        try {
            const response = await this.wuzapiApiService.post<WuzapiResponse<CheckUserResponse>>('/user/check', checkData);
            this.logger.log('Verificação de usuários concluída com sucesso');
            return response;
        } finally {
            this.wuzapiApiService.clearAuthToken();
        }
    }

    /**
     * Envia presença global do usuário
     */
    async setUserPresence(userToken: string, presenceData: UserPresenceRequest): Promise<WuzapiResponse<{
        Details: string;
    }>> {
        this.logger.log(`Definindo presença: ${presenceData.type}`);

        this.wuzapiApiService.setAuthToken(userToken);

        try {
            const response = await this.wuzapiApiService.post<WuzapiResponse<{
                Details: string;
            }>>('/user/presence', presenceData);
            this.logger.log('Presença definida com sucesso');
            return response;
        } finally {
            this.wuzapiApiService.clearAuthToken();
        }
    }

    /**
     * Obtém informações de avatar do usuário
     */
    async getUserAvatar(userToken: string, avatarData: CheckAvatarRequest): Promise<AvatarResponse> {
        this.logger.log(`Obtendo avatar do usuário: ${avatarData.Phone}`);

        this.wuzapiApiService.setAuthToken(userToken);

        try {
            const response = await this.wuzapiApiService.post<AvatarResponse>('/user/avatar', avatarData);
            this.logger.log('Avatar obtido com sucesso');
            return response;
        } finally {
            this.wuzapiApiService.clearAuthToken();
        }
    }

    /**
     * Obtém todos os contatos da conta
     */
    async getContacts(userToken: string): Promise<WuzapiResponse<ContactsResponse>> {
        this.logger.log('Obtendo lista de contatos');

        this.wuzapiApiService.setAuthToken(userToken);

        try {
            const response = await this.wuzapiApiService.get<WuzapiResponse<ContactsResponse>>('/user/contacts');
            this.logger.log('Lista de contatos obtida com sucesso');
            return response;
        } finally {
            this.wuzapiApiService.clearAuthToken();
        }
    }
}