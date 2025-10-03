import { Body, Controller, Headers, Post } from '@nestjs/common';
import { ApiHeader, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Dialog } from '@prisma/client';
import {
    ChatPresenceRequest,
    DeleteMessageRequest,
    DownloadMediaRequest,
    DownloadMediaResponse,
    MarkReadRequest,
    MessageAudioRequest,
    MessageButtonsRequest,
    MessageContactRequest,
    MessageDocumentRequest,
    MessageImageRequest,
    MessageListRequest,
    MessageLocationRequest,
    MessagePollRequest,
    MessageResponse,
    MessageStickerRequest,
    MessageTemplateRequest,
    MessageTextRequest,
    MessageVideoRequest,
    ReactionRequest,
    WuzapiResponse,
} from '../types/wuzapi.types';
import { WuzapiChatService } from './wuzapi-chat.service';

/**
 * 🎯 Controller para operações de chat do WuzAPI
 * 
 * Gerencia envio de mensagens, reações, download de mídia e
 * outras operações relacionadas ao chat do WhatsApp.
 */
@ApiTags('WuzAPI Chat')
@Controller('wuzapi/chat')
export class WuzapiChatController {
    constructor(private readonly wuzapiChatService: WuzapiChatService) { }

    @Post('send/text')
    @ApiOperation({
        summary: 'Envia mensagem de texto',
        description: 'Envia uma mensagem de texto. Phone e Body são obrigatórios.'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Mensagem enviada com sucesso',
    })
    async sendText(
        @Headers('token') userToken: string,
        @Body() messageDto: MessageTextRequest
    ): Promise<{ wuzapiResponse: WuzapiResponse<MessageResponse>, dialog: Dialog }> {
        console.log('messageDto', messageDto);
        return this.wuzapiChatService.sendText(userToken, messageDto);
    }

    @Post('send/edit')
    @ApiOperation({
        summary: 'Edita mensagem',
        description: 'Edita uma mensagem previamente enviada pelo mesmo usuário'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Mensagem editada com sucesso'
    })
    async editMessage(
        @Headers('token') userToken: string,
        @Body() editDto: {
            Id: string;
            Phone: string;
            Body: string;
        }
    ): Promise<WuzapiResponse<{ Details: string }>> {
        return this.wuzapiChatService.editMessage(userToken, editDto);
    }

    @Post('send/image')
    @ApiOperation({
        summary: 'Envia imagem',
        description: 'Envia uma mensagem de imagem (deve ser base64 em formato PNG ou JPEG)'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Imagem enviada com sucesso',
    })
    async sendImage(
        @Headers('token') userToken: string,
        @Body() messageDto: MessageImageRequest
    ): Promise<WuzapiResponse<MessageResponse>> {
        return this.wuzapiChatService.sendImage(userToken, messageDto);
    }

    @Post('send/audio')
    @ApiOperation({
        summary: 'Envia áudio',
        description: 'Envia uma mensagem de áudio (deve ser base64 em formato opus, mime type audio/ogg)'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Áudio enviado com sucesso',
    })
    async sendAudio(
        @Headers('token') userToken: string,
        @Body() messageDto: MessageAudioRequest
    ): Promise<WuzapiResponse<MessageResponse>> {
        return this.wuzapiChatService.sendAudio(userToken, messageDto);
    }

    @Post('send/video')
    @ApiOperation({
        summary: 'Envia vídeo',
        description: 'Envia uma mensagem de vídeo (deve ser base64 em formato MP4 ou 3GPP)'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Vídeo enviado com sucesso',
    })
    async sendVideo(
        @Headers('token') userToken: string,
        @Body() messageDto: MessageVideoRequest
    ): Promise<WuzapiResponse<MessageResponse>> {
        return this.wuzapiChatService.sendVideo(userToken, messageDto);
    }

    @Post('send/document')
    @ApiOperation({
        summary: 'Envia documento',
        description: 'Envia qualquer documento (deve ser base64 usando application/octet-stream)'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Documento enviado com sucesso',
    })
    async sendDocument(
        @Headers('token') userToken: string,
        @Body() messageDto: MessageDocumentRequest
    ): Promise<WuzapiResponse<MessageResponse>> {
        return this.wuzapiChatService.sendDocument(userToken, messageDto);
    }

    @Post('send/sticker')
    @ApiOperation({
        summary: 'Envia sticker',
        description: 'Envia uma mensagem de sticker (deve ser base64 em formato image/webp)'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Sticker enviado com sucesso',
    })
    async sendSticker(
        @Headers('token') userToken: string,
        @Body() messageDto: MessageStickerRequest
    ): Promise<WuzapiResponse<MessageResponse>> {
        return this.wuzapiChatService.sendSticker(userToken, messageDto);
    }

    @Post('send/location')
    @ApiOperation({
        summary: 'Envia localização',
        description: 'Envia uma mensagem de localização'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Localização enviada com sucesso',
    })
    async sendLocation(
        @Headers('token') userToken: string,
        @Body() messageDto: MessageLocationRequest
    ): Promise<WuzapiResponse<MessageResponse>> {
        return this.wuzapiChatService.sendLocation(userToken, messageDto);
    }

    @Post('send/contact')
    @ApiOperation({
        summary: 'Envia contato',
        description: 'Envia uma mensagem de contato em formato VCARD'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Contato enviado com sucesso',
    })
    async sendContact(
        @Headers('token') userToken: string,
        @Body() messageDto: MessageContactRequest
    ): Promise<WuzapiResponse<MessageResponse>> {
        return this.wuzapiChatService.sendContact(userToken, messageDto);
    }

    @Post('send/template')
    @ApiOperation({
        summary: 'Envia template',
        description: 'Envia uma mensagem template que pode conter botões de resposta rápida, URL e chamada'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Template enviado com sucesso',
    })
    async sendTemplate(
        @Headers('token') userToken: string,
        @Body() messageDto: MessageTemplateRequest
    ): Promise<WuzapiResponse<MessageResponse>> {
        return this.wuzapiChatService.sendTemplate(userToken, messageDto);
    }

    @Post('send/buttons')
    @ApiOperation({
        summary: 'Envia botões',
        description: 'Envia uma mensagem com botões'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Botões enviados com sucesso',
    })
    async sendButtons(
        @Headers('token') userToken: string,
        @Body() messageDto: MessageButtonsRequest
    ): Promise<WuzapiResponse<MessageResponse>> {
        return this.wuzapiChatService.sendButtons(userToken, messageDto);
    }

    @Post('send/list')
    @ApiOperation({
        summary: 'Envia lista',
        description: 'Envia uma mensagem de lista'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Lista enviada com sucesso',
    })
    async sendList(
        @Headers('token') userToken: string,
        @Body() messageDto: MessageListRequest
    ): Promise<WuzapiResponse<MessageResponse>> {
        return this.wuzapiChatService.sendList(userToken, messageDto);
    }

    @Post('send/poll')
    @ApiOperation({
        summary: 'Envia enquete',
        description: 'Envia uma enquete para um grupo'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Enquete enviada com sucesso',
    })
    async sendPoll(
        @Headers('token') userToken: string,
        @Body() messageDto: MessagePollRequest
    ): Promise<WuzapiResponse<MessageResponse>> {
        return this.wuzapiChatService.sendPoll(userToken, messageDto);
    }

    @Post('delete')
    @ApiOperation({
        summary: 'Deleta mensagem',
        description: 'Deleta uma mensagem enviada pelo mesmo usuário'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Mensagem deletada com sucesso'
    })
    async deleteMessage(
        @Headers('token') userToken: string,
        @Body() deleteDto: DeleteMessageRequest
    ): Promise<WuzapiResponse<{ Details: string }>> {
        return this.wuzapiChatService.deleteMessage(userToken, deleteDto);
    }

    @Post('markread')
    @ApiOperation({
        summary: 'Marca como lida',
        description: 'Marca uma ou mais mensagens recebidas como lidas'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Mensagens marcadas como lidas com sucesso'
    })
    async markAsRead(
        @Headers('token') userToken: string,
        @Body() markDto: MarkReadRequest
    ): Promise<WuzapiResponse<{ Details: string }>> {
        return this.wuzapiChatService.markAsRead(userToken, markDto);
    }

    @Post('react')
    @ApiOperation({
        summary: 'Reage à mensagem',
        description: 'Envia uma reação a alguma mensagem'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Reação enviada com sucesso',
    })
    async reactToMessage(
        @Headers('token') userToken: string,
        @Body() reactionDto: ReactionRequest
    ): Promise<WuzapiResponse<MessageResponse>> {
        return this.wuzapiChatService.reactToMessage(userToken, reactionDto);
    }

    @Post('downloadimage')
    @ApiOperation({
        summary: 'Baixa imagem',
        description: 'Baixa uma imagem de uma mensagem e retorna em base64'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Imagem baixada com sucesso',
    })
    async downloadImage(
        @Headers('token') userToken: string,
        @Body() downloadDto: DownloadMediaRequest
    ): Promise<WuzapiResponse<DownloadMediaResponse>> {
        return this.wuzapiChatService.downloadImage(userToken, downloadDto);
    }

    @Post('downloadvideo')
    @ApiOperation({
        summary: 'Baixa vídeo',
        description: 'Baixa um vídeo de uma mensagem e retorna em base64'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Vídeo baixado com sucesso',
    })
    async downloadVideo(
        @Headers('token') userToken: string,
        @Body() downloadDto: DownloadMediaRequest
    ): Promise<WuzapiResponse<DownloadMediaResponse>> {
        return this.wuzapiChatService.downloadVideo(userToken, downloadDto);
    }

    @Post('downloaddocument')
    @ApiOperation({
        summary: 'Baixa documento',
        description: 'Baixa um documento de uma mensagem e retorna em base64'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Documento baixado com sucesso',
    })
    async downloadDocument(
        @Headers('token') userToken: string,
        @Body() downloadDto: DownloadMediaRequest
    ): Promise<WuzapiResponse<DownloadMediaResponse>> {
        return this.wuzapiChatService.downloadDocument(userToken, downloadDto);
    }

    @Post('downloadaudio')
    @ApiOperation({
        summary: 'Baixa áudio',
        description: 'Baixa um áudio de uma mensagem e retorna em base64'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Áudio baixado com sucesso',
    })
    async downloadAudio(
        @Headers('token') userToken: string,
        @Body() downloadDto: DownloadMediaRequest
    ): Promise<WuzapiResponse<DownloadMediaResponse>> {
        return this.wuzapiChatService.downloadAudio(userToken, downloadDto);
    }

    @Post('presence')
    @ApiOperation({
        summary: 'Presença do chat',
        description: 'Envia indicação se está digitando ou não'
    })
    @ApiHeader({
        name: 'token',
        description: 'Token do usuário',
        required: true
    })
    @ApiResponse({
        status: 200,
        description: 'Presença do chat definida com sucesso'
    })
    async setChatPresence(
        @Headers('token') userToken: string,
        @Body() presenceDto: ChatPresenceRequest
    ): Promise<WuzapiResponse<{ Details: string }>> {
        return this.wuzapiChatService.setChatPresence(userToken, presenceDto);
    }
}