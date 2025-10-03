import { Injectable, Logger } from '@nestjs/common';
import { WuzapiApiService } from '../services/wuzapi-api.service';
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

/**
 * 🎯 Service para operações de grupo do WuzAPI
 * 
 * Gerencia criação, configuração e gerenciamento de grupos
 * do WhatsApp.
 */
@Injectable()
export class WuzapiGroupService {
    private readonly logger = new Logger(WuzapiGroupService.name);

    constructor(private readonly wuzapiApiService: WuzapiApiService) { }

    /**
     * Cria um novo grupo do WhatsApp
     */
    async createGroup(userToken: string, groupData: CreateGroupRequest): Promise<WuzapiResponse<CreateGroupResponse>> {
        this.logger.log(`Criando grupo: ${groupData.Name}`);

        this.wuzapiApiService.setAuthToken(userToken);

        try {
            const response = await this.wuzapiApiService.post<WuzapiResponse<CreateGroupResponse>>('/group/create', groupData);
            this.logger.log(`Grupo criado com sucesso: ${response.data?.JID}`);
            return response;
        } finally {
            this.wuzapiApiService.clearAuthToken();
        }
    }

    /**
     * Lista grupos inscritos
     */
    async listGroups(userToken: string): Promise<WuzapiResponse<{ Groups: GroupInfo[] }>> {
        this.logger.log('Listando grupos inscritos');

        this.wuzapiApiService.setAuthToken(userToken);

        try {
            const response = await this.wuzapiApiService.get<WuzapiResponse<{ Groups: GroupInfo[] }>>('/group/list');
            this.logger.log(`Listados ${response.data?.Groups?.length || 0} grupos`);
            return response;
        } finally {
            this.wuzapiApiService.clearAuthToken();
        }
    }

    /**
     * Obtém informações de um grupo específico
     */
    async getGroupInfo(userToken: string, groupJID: string): Promise<WuzapiResponse<GroupInfo>> {
        this.logger.log(`Obtendo informações do grupo: ${groupJID}`);

        this.wuzapiApiService.setAuthToken(userToken);

        try {
            const response = await this.wuzapiApiService.get<WuzapiResponse<GroupInfo>>(`/group/info?groupJID=${groupJID}`);
            this.logger.log('Informações do grupo obtidas com sucesso');
            return response;
        } finally {
            this.wuzapiApiService.clearAuthToken();
        }
    }

    /**
     * Obtém link de convite do grupo
     */
    async getGroupInviteLink(userToken: string, groupJID: string, reset: boolean = false): Promise<WuzapiResponse<GroupInviteLinkResponse>> {
        this.logger.log(`Obtendo link de convite do grupo: ${groupJID}`);

        this.wuzapiApiService.setAuthToken(userToken);

        try {
            const response = await this.wuzapiApiService.get<WuzapiResponse<GroupInviteLinkResponse>>(`/group/invitelink?groupJID=${groupJID}&reset=${reset}`);
            this.logger.log('Link de convite obtido com sucesso');
            return response;
        } finally {
            this.wuzapiApiService.clearAuthToken();
        }
    }

    /**
     * Define status de bloqueio do grupo
     */
    async setGroupLocked(userToken: string, lockedData: GroupLockedRequest): Promise<WuzapiResponse<{ Details: string }>> {
        this.logger.log(`Definindo status de bloqueio do grupo: ${lockedData.GroupJID} - ${lockedData.Locked ? 'bloqueado' : 'desbloqueado'}`);

        this.wuzapiApiService.setAuthToken(userToken);

        try {
            const response = await this.wuzapiApiService.post<WuzapiResponse<{ Details: string }>>('/group/locked', lockedData);
            this.logger.log('Status de bloqueio do grupo definido com sucesso');
            return response;
        } finally {
            this.wuzapiApiService.clearAuthToken();
        }
    }

    /**
     * Define timer de mensagens efêmeras
     */
    async setGroupEphemeral(userToken: string, ephemeralData: GroupEphemeralRequest): Promise<WuzapiResponse<{ Details: string }>> {
        this.logger.log(`Definindo timer efêmero do grupo: ${ephemeralData.GroupJID} - ${ephemeralData.Duration}`);

        this.wuzapiApiService.setAuthToken(userToken);

        try {
            const response = await this.wuzapiApiService.post<WuzapiResponse<{ Details: string }>>('/group/ephemeral', ephemeralData);
            this.logger.log('Timer efêmero do grupo definido com sucesso');
            return response;
        } finally {
            this.wuzapiApiService.clearAuthToken();
        }
    }

    /**
     * Altera foto do grupo
     */
    async setGroupPhoto(userToken: string, photoData: GroupPhotoRequest): Promise<WuzapiResponse<GroupPhotoResponse>> {
        this.logger.log(`Alterando foto do grupo: ${photoData.GroupJID}`);

        this.wuzapiApiService.setAuthToken(userToken);

        try {
            const response = await this.wuzapiApiService.post<WuzapiResponse<GroupPhotoResponse>>('/group/photo', photoData);
            this.logger.log('Foto do grupo alterada com sucesso');
            return response;
        } finally {
            this.wuzapiApiService.clearAuthToken();
        }
    }

    /**
     * Remove foto do grupo
     */
    async removeGroupPhoto(userToken: string, removeData: RemoveGroupPhotoRequest): Promise<WuzapiResponse<{ Details: string }>> {
        this.logger.log(`Removendo foto do grupo: ${removeData.GroupJID}`);

        this.wuzapiApiService.setAuthToken(userToken);

        try {
            const response = await this.wuzapiApiService.post<WuzapiResponse<{ Details: string }>>('/group/photo/remove', removeData);
            this.logger.log('Foto do grupo removida com sucesso');
            return response;
        } finally {
            this.wuzapiApiService.clearAuthToken();
        }
    }

    /**
     * Sai do grupo
     */
    async leaveGroup(userToken: string, leaveData: GroupLeaveRequest): Promise<WuzapiResponse<{ Details: string }>> {
        this.logger.log(`Saindo do grupo: ${leaveData.GroupJID}`);

        this.wuzapiApiService.setAuthToken(userToken);

        try {
            const response = await this.wuzapiApiService.post<WuzapiResponse<{ Details: string }>>('/group/leave', leaveData);
            this.logger.log('Saiu do grupo com sucesso');
            return response;
        } finally {
            this.wuzapiApiService.clearAuthToken();
        }
    }

    /**
     * Altera nome do grupo
     */
    async setGroupName(userToken: string, nameData: GroupNameRequest): Promise<WuzapiResponse<{ Details: string }>> {
        this.logger.log(`Alterando nome do grupo: ${nameData.GroupJID} - ${nameData.Name}`);

        this.wuzapiApiService.setAuthToken(userToken);

        try {
            const response = await this.wuzapiApiService.post<WuzapiResponse<{ Details: string }>>('/group/name', nameData);
            this.logger.log('Nome do grupo alterado com sucesso');
            return response;
        } finally {
            this.wuzapiApiService.clearAuthToken();
        }
    }

    /**
     * Define tópico/descrição do grupo
     */
    async setGroupTopic(userToken: string, topicData: GroupTopicRequest): Promise<WuzapiResponse<{ Details: string }>> {
        this.logger.log(`Definindo tópico do grupo: ${topicData.GroupJID}`);

        this.wuzapiApiService.setAuthToken(userToken);

        try {
            const response = await this.wuzapiApiService.post<WuzapiResponse<{ Details: string }>>('/group/topic', topicData);
            this.logger.log('Tópico do grupo definido com sucesso');
            return response;
        } finally {
            this.wuzapiApiService.clearAuthToken();
        }
    }

    /**
     * Define modo de anúncio do grupo
     */
    async setGroupAnnounce(userToken: string, announceData: GroupAnnounceRequest): Promise<WuzapiResponse<{ Details: string }>> {
        this.logger.log(`Definindo modo de anúncio do grupo: ${announceData.GroupJID} - ${announceData.Announce ? 'ativado' : 'desativado'}`);

        this.wuzapiApiService.setAuthToken(userToken);

        try {
            const response = await this.wuzapiApiService.post<WuzapiResponse<{ Details: string }>>('/group/announce', announceData);
            this.logger.log('Modo de anúncio do grupo definido com sucesso');
            return response;
        } finally {
            this.wuzapiApiService.clearAuthToken();
        }
    }

    /**
     * Entra em um grupo via código de convite
     */
    async joinGroup(userToken: string, joinData: GroupJoinRequest): Promise<WuzapiResponse<{ Details: string }>> {
        this.logger.log(`Entrando no grupo: ${joinData.Code}`);

        this.wuzapiApiService.setAuthToken(userToken);

        try {
            const response = await this.wuzapiApiService.post<WuzapiResponse<{ Details: string }>>('/group/join', joinData);
            this.logger.log('Entrou no grupo com sucesso');
            return response;
        } finally {
            this.wuzapiApiService.clearAuthToken();
        }
    }

    /**
     * Obtém informações sobre código de convite
     */
    async getGroupInviteInfo(userToken: string, inviteData: GroupInviteInfoRequest): Promise<WuzapiResponse<GroupInviteInfoResponse>> {
        this.logger.log(`Obtendo informações do convite: ${inviteData.Code}`);

        this.wuzapiApiService.setAuthToken(userToken);

        try {
            const response = await this.wuzapiApiService.post<WuzapiResponse<GroupInviteInfoResponse>>('/group/inviteinfo', inviteData);
            this.logger.log('Informações do convite obtidas com sucesso');
            return response;
        } finally {
            this.wuzapiApiService.clearAuthToken();
        }
    }

    /**
     * Atualiza participantes do grupo
     */
    async updateGroupParticipants(userToken: string, updateData: UpdateGroupParticipantsRequest): Promise<WuzapiResponse<{ Details: string }>> {
        this.logger.log(`Atualizando participantes do grupo: ${updateData.GroupJID} - ${updateData.Action} - ${updateData.Phone.length} participantes`);

        this.wuzapiApiService.setAuthToken(userToken);

        try {
            const response = await this.wuzapiApiService.post<WuzapiResponse<{ Details: string }>>('/group/updateparticipants', updateData);
            this.logger.log('Participantes do grupo atualizados com sucesso');
            return response;
        } finally {
            this.wuzapiApiService.clearAuthToken();
        }
    }
}