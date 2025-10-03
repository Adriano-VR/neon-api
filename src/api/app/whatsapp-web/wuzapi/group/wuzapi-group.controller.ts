import { Body, Controller, Get, Headers, Post, Query } from '@nestjs/common';
import { ApiHeader, ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import {
    CreateGroupRequest,
    CreateGroupResponse,
    GroupAnnounceRequest,
    GroupEphemeralRequest,
    GroupInfo,
    GroupInviteInfoRequest,
    GroupInviteInfoResponse,
    GroupInviteLinkResponse,
    GroupJoinRequest,
    GroupLeaveRequest,
    GroupLockedRequest,
    GroupNameRequest,
    GroupPhotoRequest,
    GroupPhotoResponse,
    GroupTopicRequest,
    RemoveGroupPhotoRequest,
    UpdateGroupParticipantsRequest,
    WuzapiResponse,
} from '../types/wuzapi.types';
import { WuzapiGroupService } from './wuzapi-group.service';

/**
 * 🎯 Controller para operações de grupo do WuzAPI
 * 
 * Gerencia criação, configuração e gerenciamento de grupos
 * do WhatsApp.
 */
@ApiTags('WuzAPI Group')
@Controller('wuzapi/group')
export class WuzapiGroupController {
    constructor(private readonly wuzapiGroupService: WuzapiGroupService) { }

    @Post('create')
    @ApiOperation({
        summary: 'Cria grupo',
        description: 'Cria um novo grupo do WhatsApp com o nome e participantes especificados'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Grupo criado com sucesso',
    })
    async createGroup(
        @Headers('token') userToken: string,
        @Body() groupDto: CreateGroupRequest
    ): Promise<WuzapiResponse<CreateGroupResponse>> {
        return this.wuzapiGroupService.createGroup(userToken, groupDto);
    }

    @Get('list')
    @ApiOperation({
        summary: 'Lista grupos',
        description: 'Retorna lista completa de grupos inscritos'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Lista de grupos obtida com sucesso',
    })
    async listGroups(
        @Headers('token') userToken: string
    ): Promise<WuzapiResponse<{ Groups: GroupInfo[] }>> {
        return this.wuzapiGroupService.listGroups(userToken);
    }

    @Get('info')
    @ApiOperation({
        summary: 'Informações do grupo',
        description: 'Retorna informações sobre um grupo específico'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiQuery({
        name: 'groupJID',
        description: 'JID do grupo para obter informações',
        type: 'string'
    })
    @ApiResponse({
        status: 200,
        description: 'Informações do grupo obtidas com sucesso',
    })
    async getGroupInfo(
        @Headers('token') userToken: string,
        @Query('groupJID') groupJID: string
    ): Promise<WuzapiResponse<GroupInfo>> {
        return this.wuzapiGroupService.getGroupInfo(userToken, groupJID);
    }

    @Get('invitelink')
    @ApiOperation({
        summary: 'Link de convite do grupo',
        description: 'Obtém link de convite do grupo, opcionalmente resetando para criar um novo'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiQuery({
        name: 'groupJID',
        description: 'JID do grupo para obter link de convite',
        type: 'string'
    })
    @ApiQuery({
        name: 'reset',
        description: 'Se deve revogar o link antigo e gerar um novo',
        type: 'boolean',
        required: false
    })
    @ApiResponse({
        status: 200,
        description: 'Link de convite obtido com sucesso',
    })
    async getGroupInviteLink(
        @Headers('token') userToken: string,
        @Query('groupJID') groupJID: string,
        @Query('reset') reset: boolean = false
    ): Promise<WuzapiResponse<GroupInviteLinkResponse>> {
        return this.wuzapiGroupService.getGroupInviteLink(userToken, groupJID, reset);
    }

    @Post('locked')
    @ApiOperation({
        summary: 'Status de bloqueio do grupo',
        description: 'Configura se apenas admins podem modificar informações do grupo'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Status de bloqueio definido com sucesso'
    })
    async setGroupLocked(
        @Headers('token') userToken: string,
        @Body() lockedDto: GroupLockedRequest
    ): Promise<WuzapiResponse<{ Details: string }>> {
        return this.wuzapiGroupService.setGroupLocked(userToken, lockedDto);
    }

    @Post('ephemeral')
    @ApiOperation({
        summary: 'Mensagens efêmeras',
        description: 'Configura mensagens que desaparecem automaticamente após duração especificada'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Timer efêmero definido com sucesso'
    })
    async setGroupEphemeral(
        @Headers('token') userToken: string,
        @Body() ephemeralDto: GroupEphemeralRequest
    ): Promise<WuzapiResponse<{ Details: string }>> {
        return this.wuzapiGroupService.setGroupEphemeral(userToken, ephemeralDto);
    }

    @Post('photo')
    @ApiOperation({
        summary: 'Altera foto do grupo',
        description: 'Permite alterar foto/imagem do grupo. Retorna o ID da imagem'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Foto do grupo alterada com sucesso',
    })
    async setGroupPhoto(
        @Headers('token') userToken: string,
        @Body() photoDto: GroupPhotoRequest
    ): Promise<WuzapiResponse<GroupPhotoResponse>> {
        return this.wuzapiGroupService.setGroupPhoto(userToken, photoDto);
    }

    @Post('photo/remove')
    @ApiOperation({
        summary: 'Remove foto do grupo',
        description: 'Remove a foto/imagem atual do grupo especificado'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Foto do grupo removida com sucesso'
    })
    async removeGroupPhoto(
        @Headers('token') userToken: string,
        @Body() removeDto: RemoveGroupPhotoRequest
    ): Promise<WuzapiResponse<{ Details: string }>> {
        return this.wuzapiGroupService.removeGroupPhoto(userToken, removeDto);
    }

    @Post('leave')
    @ApiOperation({
        summary: 'Sai do grupo',
        description: 'Remove o usuário autenticado do grupo especificado'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Saiu do grupo com sucesso'
    })
    async leaveGroup(
        @Headers('token') userToken: string,
        @Body() leaveDto: GroupLeaveRequest
    ): Promise<WuzapiResponse<{ Details: string }>> {
        return this.wuzapiGroupService.leaveGroup(userToken, leaveDto);
    }

    @Post('name')
    @ApiOperation({
        summary: 'Altera nome do grupo',
        description: 'Atualiza o nome do grupo especificado'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Nome do grupo alterado com sucesso'
    })
    async setGroupName(
        @Headers('token') userToken: string,
        @Body() nameDto: GroupNameRequest
    ): Promise<WuzapiResponse<{ Details: string }>> {
        return this.wuzapiGroupService.setGroupName(userToken, nameDto);
    }

    @Post('topic')
    @ApiOperation({
        summary: 'Define tópico do grupo',
        description: 'Atualiza o tópico ou descrição do grupo especificado'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Tópico do grupo definido com sucesso'
    })
    async setGroupTopic(
        @Headers('token') userToken: string,
        @Body() topicDto: GroupTopicRequest
    ): Promise<WuzapiResponse<{ Details: string }>> {
        return this.wuzapiGroupService.setGroupTopic(userToken, topicDto);
    }

    @Post('announce')
    @ApiOperation({
        summary: 'Modo de anúncio',
        description: 'Ativa ou desativa modo de anúncio (apenas admins podem enviar mensagens)'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Modo de anúncio definido com sucesso'
    })
    async setGroupAnnounce(
        @Headers('token') userToken: string,
        @Body() announceDto: GroupAnnounceRequest
    ): Promise<WuzapiResponse<{ Details: string }>> {
        return this.wuzapiGroupService.setGroupAnnounce(userToken, announceDto);
    }

    @Post('join')
    @ApiOperation({
        summary: 'Entra no grupo',
        description: 'Entra no grupo do WhatsApp usando o código de convite fornecido'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Entrou no grupo com sucesso'
    })
    async joinGroup(
        @Headers('token') userToken: string,
        @Body() joinDto: GroupJoinRequest
    ): Promise<WuzapiResponse<{ Details: string }>> {
        return this.wuzapiGroupService.joinGroup(userToken, joinDto);
    }

    @Post('inviteinfo')
    @ApiOperation({
        summary: 'Informações do convite',
        description: 'Retorna detalhes sobre um grupo do WhatsApp dado um código de convite'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Informações do convite obtidas com sucesso',
    })
    async getGroupInviteInfo(
        @Headers('token') userToken: string,
        @Body() inviteDto: GroupInviteInfoRequest
    ): Promise<WuzapiResponse<GroupInviteInfoResponse>> {
        return this.wuzapiGroupService.getGroupInviteInfo(userToken, inviteDto);
    }

    @Post('updateparticipants')
    @ApiOperation({
        summary: 'Atualiza participantes',
        description: 'Adiciona, remove, promove ou rebaixa participantes do grupo'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Participantes atualizados com sucesso'
    })
    async updateGroupParticipants(
        @Headers('token') userToken: string,
        @Body() updateDto: UpdateGroupParticipantsRequest
    ): Promise<WuzapiResponse<{ Details: string }>> {
        return this.wuzapiGroupService.updateGroupParticipants(userToken, updateDto);
    }
}