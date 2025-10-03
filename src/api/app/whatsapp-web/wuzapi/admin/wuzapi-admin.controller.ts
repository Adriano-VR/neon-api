import { Body, Controller, Delete, Get, Headers, HttpCode, HttpStatus, Param, Post } from '@nestjs/common';
import { ApiHeader, ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import {
    CreateUserRequest,
    User,
    UserListResponse,
    WuzapiResponse,
} from '../types/wuzapi.types';
import { WuzapiAdminService } from './wuzapi-admin.service';

/**
 * 🎯 Controller para operações administrativas do WuzAPI
 * 
 * Endpoints que requerem token de administrador para gerenciar usuários
 * e configurações do sistema.
 */
@ApiTags('WuzAPI Admin')
@Controller('wuzapi/admin')
export class WuzapiAdminController {
    constructor(private readonly wuzapiAdminService: WuzapiAdminService) { }

    @Get('users')
    @ApiOperation({
        summary: 'Lista usuários',
        description: 'Retorna lista de usuários do sistema com status de conexão e outras informações'
    })
    @ApiHeader({
        name: 'Authorization',
        description: 'Token de administrador',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Lista de usuários retornada com sucesso',
    })
    async listUsers(
        @Headers('authorization') adminToken: string
    ): Promise<WuzapiResponse<UserListResponse[]>> {
        return this.wuzapiAdminService.listUsers(adminToken);
    }

    @Post('users')
    @HttpCode(HttpStatus.CREATED)
    @ApiOperation({
        summary: 'Cria usuário',
        description: 'Adiciona um novo usuário ao banco de dados'
    })
    @ApiHeader({
        name: 'Authorization',
        description: 'Token de administrador',
        required: true
    })
    @ApiResponse({
        status: 201,
        description: 'Usuário criado com sucesso',
    })
    async createUser(
        @Headers('authorization') adminToken: string,
        @Body() createUserDto: CreateUserRequest
    ): Promise<WuzapiResponse<User>> {
        return this.wuzapiAdminService.createUser(adminToken, createUserDto);
    }

    @Delete('users/:id')
    @ApiOperation({
        summary: 'Remove usuário',
        description: 'Remove um usuário do banco de dados'
    })
    @ApiHeader({
        name: 'Authorization',
        description: 'Token de administrador',
        required: true
    })
    @ApiParam({
        name: 'id',
        description: 'ID do usuário a ser removido',
        type: 'string'
    })
    @ApiResponse({
        status: 200,
        description: 'Usuário removido com sucesso'
    })
    async deleteUser(
        @Headers('authorization') adminToken: string,
        @Param('id') userId: string
    ): Promise<WuzapiResponse<{ id: string }>> {
        return this.wuzapiAdminService.deleteUser(adminToken, userId);
    }

    @Delete('users/:id/full')
    @ApiOperation({
        summary: 'Remove usuário completamente',
        description: 'Remove usuário do banco, S3, faz logout e limpa da memória'
    })
    @ApiHeader({
        name: 'Authorization',
        description: 'Token de administrador',
        required: true
    })
    @ApiParam({
        name: 'id',
        description: 'ID do usuário a ser removido completamente',
        type: 'string'
    })
    @ApiResponse({
        status: 200,
        description: 'Usuário removido completamente com sucesso'
    })
    async deleteUserFull(
        @Headers('authorization') adminToken: string,
        @Param('id') userId: string
    ): Promise<WuzapiResponse<{
        id: string;
        jid: string;
        name: string;
    }>> {
        return this.wuzapiAdminService.deleteUserFull(adminToken, userId);
    }
}