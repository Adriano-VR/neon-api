import { Body, Controller, Get, Headers, Post } from '@nestjs/common';
import { ApiHeader, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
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
import { WuzapiUserService } from './wuzapi-user.service';

/**
 * 🎯 Controller para operações de usuário do WuzAPI
 * 
 * Gerencia informações de usuários, presença, avatares e contatos
 * do WhatsApp.
 */
@ApiTags('WuzAPI User')
@Controller('wuzapi/user')
export class WuzapiUserController {
    constructor(private readonly wuzapiUserService: WuzapiUserService) { }

    @Post('info')
    @ApiOperation({
        summary: 'Informações de usuários',
        description: 'Obtém informações extras sobre usuários do WhatsApp'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Informações obtidas com sucesso',
    })
    async getUserInfo(
        @Headers('token') userToken: string,
        @Body() checkUserDto: CheckUserRequest
    ): Promise<WuzapiResponse<UserInfoResponse>> {
        return this.wuzapiUserService.getUserInfo(userToken, checkUserDto);
    }

    @Post('check')
    @ApiOperation({
        summary: 'Verifica usuários',
        description: 'Verifica se usuários têm conta no WhatsApp'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Verificação concluída com sucesso',
    })
    async checkUsers(
        @Headers('token') userToken: string,
        @Body() checkUserDto: CheckUserRequest
    ): Promise<WuzapiResponse<CheckUserResponse>> {
        return this.wuzapiUserService.checkUsers(userToken, checkUserDto);
    }

    @Post('presence')
    @ApiOperation({
        summary: 'Presença do usuário',
        description: 'Envia presença global do usuário (Disponível ou Indisponível)'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Presença definida com sucesso'
    })
    async setUserPresence(
        @Headers('token') userToken: string,
        @Body() presenceDto: UserPresenceRequest
    ): Promise<WuzapiResponse<{ Details: string }>> {
        return this.wuzapiUserService.setUserPresence(userToken, presenceDto);
    }

    @Post('avatar')
    @ApiOperation({
        summary: 'Avatar do usuário',
        description: 'Obtém informações sobre fotos de perfil dos usuários no WhatsApp'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Avatar obtido com sucesso',
    })
    async getUserAvatar(
        @Headers('token') userToken: string,
        @Body() avatarDto: CheckAvatarRequest
    ): Promise<AvatarResponse> {
        return this.wuzapiUserService.getUserAvatar(userToken, avatarDto);
    }

    @Get('contacts')
    @ApiOperation({
        summary: 'Lista de contatos',
        description: 'Obtém lista completa de contatos da conta conectada'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Lista de contatos obtida com sucesso',
    })
    async getContacts(
        @Headers('token') userToken: string
    ): Promise<WuzapiResponse<ContactsResponse>> {
        return this.wuzapiUserService.getContacts(userToken);
    }
}