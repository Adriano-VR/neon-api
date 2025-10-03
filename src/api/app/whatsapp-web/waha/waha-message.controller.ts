import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentUser } from '../../../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../../../auth/jwt.auth.guard';
import { WahaMessageService } from './waha-message.service';

@ApiTags('WAHA Messages')
@Controller('api/apps/waha/messages')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('api-key')
export class WahaMessageController {
  constructor(private readonly wahaMessageService: WahaMessageService) {}

  @Post(':sessionId/send')
  @ApiOperation({ summary: 'Enviar mensagem de texto' })
  @ApiParam({
    name: 'sessionId',
    description: 'ID da sessão',
  })
  @ApiResponse({
    status: 200,
    description: 'Mensagem enviada com sucesso',
    schema: {
      example: {
        id: 'msg_123',
        timestamp: '2024-01-01T00:00:00.000Z',
        status: 'SENT',
      },
    },
  })
  async sendTextMessage(
    @Param('sessionId') sessionId: string,
    @Body() body: { to: string; text: string; options?: any },
  ) {
    console.log('🔄 Controller: sendTextMessage chamado para:', sessionId);
    console.log('🔄 To:', body.to);
    console.log('🔄 Text:', body.text?.substring(0, 50) + '...');

    if (!body.to?.trim()) {
      throw new BadRequestException('Destinatário é obrigatório');
    }

    if (!body.text?.trim()) {
      throw new BadRequestException('Texto da mensagem é obrigatório');
    }

    const result = await this.wahaMessageService.sendTextMessage(
      sessionId,
      body.to.trim(),
      body.text.trim(),
      body.options,
    );

    console.log('✅ Controller: sendTextMessage retornou:', result);
    return result;
  }

  @Post(':sessionId/send-media')
  @ApiOperation({ summary: 'Enviar mensagem de mídia' })
  @ApiParam({
    name: 'sessionId',
    description: 'ID da sessão',
  })
  @ApiResponse({
    status: 200,
    description: 'Mensagem de mídia enviada com sucesso',
  })
  async sendMediaMessage(
    @Param('sessionId') sessionId: string,
    @Body() body: { to: string; media: any; caption?: string; options?: any },
  ) {
    console.log('🔄 Controller: sendMediaMessage chamado para:', sessionId);
    console.log('🔄 To:', body.to);
    console.log('🔄 Media type:', body.media?.type);

    if (!body.to?.trim()) {
      throw new BadRequestException('Destinatário é obrigatório');
    }

    if (!body.media) {
      throw new BadRequestException('Mídia é obrigatória');
    }

    const result = await this.wahaMessageService.sendMediaMessage(
      sessionId,
      body.to.trim(),
      body.media,
      body.caption,
      body.options,
    );

    console.log('✅ Controller: sendMediaMessage retornou:', result);
    return result;
  }

  @Post(':sessionId/send-location')
  @ApiOperation({ summary: 'Enviar mensagem de localização' })
  @ApiParam({
    name: 'sessionId',
    description: 'ID da sessão',
  })
  @ApiResponse({
    status: 200,
    description: 'Mensagem de localização enviada com sucesso',
  })
  async sendLocationMessage(
    @Param('sessionId') sessionId: string,
    @Body() body: { to: string; location: any; options?: any },
  ) {
    console.log('🔄 Controller: sendLocationMessage chamado para:', sessionId);
    console.log('🔄 To:', body.to);
    console.log('🔄 Location:', body.location);

    if (!body.to?.trim()) {
      throw new BadRequestException('Destinatário é obrigatório');
    }

    if (!body.location) {
      throw new BadRequestException('Localização é obrigatória');
    }

    const result = await this.wahaMessageService.sendLocationMessage(
      sessionId,
      body.to.trim(),
      body.location,
      body.options,
    );

    console.log('✅ Controller: sendLocationMessage retornou:', result);
    return result;
  }

  @Post(':sessionId/send-contact')
  @ApiOperation({ summary: 'Enviar mensagem de contato' })
  @ApiParam({
    name: 'sessionId',
    description: 'ID da sessão',
  })
  @ApiResponse({
    status: 200,
    description: 'Mensagem de contato enviada com sucesso',
  })
  async sendContactMessage(
    @Param('sessionId') sessionId: string,
    @Body() body: { to: string; contact: any; options?: any },
  ) {
    console.log('🔄 Controller: sendContactMessage chamado para:', sessionId);
    console.log('🔄 To:', body.to);
    console.log('🔄 Contact:', body.contact);

    if (!body.to?.trim()) {
      throw new BadRequestException('Destinatário é obrigatório');
    }

    if (!body.contact) {
      throw new BadRequestException('Contato é obrigatório');
    }

    const result = await this.wahaMessageService.sendContactMessage(
      sessionId,
      body.to.trim(),
      body.contact,
      body.options,
    );

    console.log('✅ Controller: sendContactMessage retornou:', result);
    return result;
  }

  @Get(':sessionId/messages')
  @ApiOperation({ summary: 'Obter mensagens de um chat' })
  @ApiParam({
    name: 'sessionId',
    description: 'ID da sessão',
  })
  @ApiQuery({
    name: 'chatId',
    description: 'ID do chat',
    required: true,
  })
  @ApiQuery({
    name: 'limit',
    description: 'Limite de mensagens',
    required: false,
  })
  @ApiQuery({
    name: 'offset',
    description: 'Offset para paginação',
    required: false,
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de mensagens',
  })
  async getMessages(
    @Param('sessionId') sessionId: string,
    @Query('chatId') chatId: string,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    console.log('🔄 Controller: getMessages chamado para:', sessionId);
    console.log('🔄 ChatId:', chatId);
    console.log('🔄 Limit:', limit);
    console.log('🔄 Offset:', offset);

    if (!chatId?.trim()) {
      throw new BadRequestException('ID do chat é obrigatório');
    }

    const options = {
      limit: limit ? parseInt(limit, 10) : 50,
      offset: offset ? parseInt(offset, 10) : 0,
    };

    const result = await this.wahaMessageService.getMessages(
      sessionId,
      chatId.trim(),
      options,
    );

    console.log(
      '✅ Controller: getMessages retornou:',
      result.messages?.length,
      'mensagens',
    );
    return result;
  }

  @Post(':sessionId/messages/read')
  @ApiOperation({ summary: 'Marcar mensagens como lidas' })
  @ApiParam({
    name: 'sessionId',
    description: 'ID da sessão',
  })
  @ApiResponse({
    status: 200,
    description: 'Mensagens marcadas como lidas',
  })
  async markMessagesAsRead(
    @Param('sessionId') sessionId: string,
    @Body() body: { chatId: string; messageIds?: string[] },
  ) {
    console.log('🔄 Controller: markMessagesAsRead chamado para:', sessionId);
    console.log('🔄 ChatId:', body.chatId);
    console.log('🔄 MessageIds:', body.messageIds);

    if (!body.chatId?.trim()) {
      throw new BadRequestException('ID do chat é obrigatório');
    }

    const result = await this.wahaMessageService.markMessagesAsRead(
      sessionId,
      body.chatId.trim(),
      body.messageIds,
    );

    console.log('✅ Controller: markMessagesAsRead retornou:', result);
    return result;
  }

  @Post(':sessionId/messages/typing')
  @ApiOperation({ summary: 'Enviar indicador de digitação' })
  @ApiParam({
    name: 'sessionId',
    description: 'ID da sessão',
  })
  @ApiResponse({
    status: 200,
    description: 'Indicador de digitação enviado',
  })
  async sendTypingIndicator(
    @Param('sessionId') sessionId: string,
    @Body() body: { chatId: string; duration?: number },
  ) {
    console.log('🔄 Controller: sendTypingIndicator chamado para:', sessionId);
    console.log('🔄 ChatId:', body.chatId);
    console.log('🔄 Duration:', body.duration);

    if (!body.chatId?.trim()) {
      throw new BadRequestException('ID do chat é obrigatório');
    }

    const result = await this.wahaMessageService.sendTypingIndicator(
      sessionId,
      body.chatId.trim(),
      body.duration || 5000,
    );

    console.log('✅ Controller: sendTypingIndicator retornou:', result);
    return result;
  }
}
