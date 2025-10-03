import { Injectable, Logger } from '@nestjs/common';
import { WuzapiApiService } from '../services/wuzapi-api.service';
import {
    CreateUserRequest,
    User,
    UserListResponse,
    WuzapiResponse,
} from '../types/wuzapi.types';

/**
 * 🎯 Service para operações administrativas do WuzAPI
 * 
 * Gerencia usuários, configurações e operações administrativas
 * que requerem token de admin.
 */
@Injectable()
export class WuzapiAdminService {
    private readonly logger = new Logger(WuzapiAdminService.name);

    constructor(private readonly wuzapiApiService: WuzapiApiService) { }

    /**
     * Lista todos os usuários do sistema
     */
    async listUsers(adminToken: string): Promise<WuzapiResponse<UserListResponse[]>> {
        this.logger.log('Listando usuários do sistema');

        this.wuzapiApiService.setAdminToken(adminToken);

        try {
            const response = await this.wuzapiApiService.get<WuzapiResponse<UserListResponse[]>>('/admin/users');
            this.logger.log(`Listados ${response.data?.length || 0} usuários`);
            return response;
        } finally {
            this.wuzapiApiService.clearAdminToken();
        }
    }

    /**
     * Cria um novo usuário
     */
    async createUser(adminToken: string, userData: CreateUserRequest): Promise<WuzapiResponse<User>> {
        this.logger.log(`Criando usuário: ${userData.name}`);


        this.wuzapiApiService.setAdminToken("{\"value\":\"1234ABCD\",\"expiry\":1757554253092}");

        try {
            const response = await this.wuzapiApiService.post<WuzapiResponse<User>>('/admin/users', userData);
            this.logger.log(`Usuário criado com sucesso: ${response.data?.id}`);
            return response;
        } finally {
            this.wuzapiApiService.clearAdminToken();
        }
    }

    /**
     * Remove um usuário do banco de dados
     */
    async deleteUser(adminToken: string, userId: string): Promise<WuzapiResponse<{ id: string }>> {
        this.logger.log(`Removendo usuário: ${userId}`);

        this.wuzapiApiService.setAdminToken("{\"value\":\"1234ABCD\",\"expiry\":1757554253092}");

        try {
            const response = await this.wuzapiApiService.delete<WuzapiResponse<{ id: string }>>(`/admin/users/${userId}`);
            this.logger.log(`Usuário removido com sucesso: ${userId}`);
            return response;
        } finally {
            this.wuzapiApiService.clearAdminToken();
        }
    }

    /**
     * Remove um usuário completamente (banco, S3, logout e limpeza de memória)
     */
    async deleteUserFull(adminToken: string, userId: string): Promise<WuzapiResponse<{
        id: string;
        jid: string;
        name: string;
    }>> {
        this.logger.log(`Removendo usuário completamente: ${userId}`);

        this.wuzapiApiService.setAdminToken(adminToken);

        try {
            const response = await this.wuzapiApiService.delete<WuzapiResponse<{
                id: string;
                jid: string;
                name: string;
            }>>(`/admin/users/${userId}/full`);
            this.logger.log(`Usuário removido completamente: ${userId}`);
            return response;
        } finally {
            this.wuzapiApiService.clearAdminToken();
        }
    }
}