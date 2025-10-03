import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';

import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../../auth/jwt.auth.guard';
import { CurrentUser } from '../../../../common/decorators/current-user.decorator';
import { WahaIntegrationService } from './waha-credential.service';

@ApiTags('WAHA Integration')
@Controller('sessions')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('api-key')
export class WahaIntegrationController {
  constructor(
    private readonly wahaIntegrationService: WahaIntegrationService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Obter todas as sessões de uma integração' })
  @ApiQuery({
    name: 'credentialId',
    description: 'ID da integração',
    required: true,
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de sessões',
    schema: {
      example: [
        {
          id: 'uuid',
          sessionId: 'session_123',
          wahaSessionId: 'session_01k3m33bnc4yenyj4hkat0ks44',
          name: 'Minha Sessão',
          status: 'CONNECTED',
          phoneNumber: '5511999999999',
          isActive: true,
          createdAt: '2024-01-01T00:00:00.000Z',
          updatedAt: '2024-01-01T00:00:00.000Z',
        },
      ],
    },
  })
  async getAllSessions(
    @CurrentUser() user: any,
    @Query('credentialId') credentialId: string,
  ) {
    console.log(
      '🔄 Controller: getAllSessions chamado para credentialId:',
      credentialId,
    );
    console.log('🔄 User ID:', user?.id);

    if (!credentialId) {
      throw new BadRequestException('IntegrationId é obrigatório');
    }

    const result = await this.wahaIntegrationService.getAllSessions(
      credentialId,
      user?.id,
    );

    console.log('✅ Controller: getAllSessions retornou:', result);
    return result;
  }

  @Post()
  @ApiOperation({ summary: 'Criar nova sessão WhatsApp' })
  @ApiQuery({
    name: 'credentialId',
    description: 'ID da integração',
    required: true,
  })
  @ApiResponse({
    status: 201,
    description: 'Sessão criada com sucesso',
    schema: {
      example: {
        id: 'uuid',
        sessionId: 'session_123',
        wahaSessionId: 'session_01k3m33bnc4yenyj4hkat0ks44',
        name: 'Nova Sessão',
        status: 'DISCONNECTED',
        isActive: false,
        createdAt: '2024-01-01T00:00:00.000Z',
        updatedAt: '2024-01-01T00:00:00.000Z',
      },
    },
  })
  async createSession(
    @CurrentUser() user: any,
    @Query('credentialId') credentialId: string,
    @Body() body: { name: string },
  ) {
    console.log('🔄 Controller: createSession chamado');
    console.log('🔄 User ID:', user?.id);
    console.log('🔄 IntegrationId:', credentialId);
    console.log('🔄 Body:', body);

    if (!credentialId) {
      throw new BadRequestException('IntegrationId é obrigatório');
    }

    if (!body.name?.trim()) {
      throw new BadRequestException('Nome da sessão é obrigatório');
    }

    const result = await this.wahaIntegrationService.createSession(
      credentialId,
      body.name.trim(),
      user?.id,
    );

    console.log('✅ Controller: createSession retornou:', result);
    return result;
  }

  @Get(':sessionId')
  @ApiOperation({ summary: 'Obter detalhes de uma sessão' })
  @ApiParam({
    name: 'sessionId',
    description: 'ID da sessão',
  })
  @ApiQuery({
    name: 'credentialId',
    description: 'ID da integração',
    required: true,
  })
  @ApiResponse({
    status: 200,
    description: 'Detalhes da sessão',
  })
  async getSessionDetails(
    @CurrentUser() user: any,
    @Param('sessionId') sessionId: string,
    @Query('credentialId') credentialId: string,
  ) {
    console.log('🔄 Controller: getSessionDetails chamado');
    console.log('🔄 SessionId:', sessionId);
    console.log('🔄 IntegrationId:', credentialId);

    if (!credentialId) {
      throw new BadRequestException('IntegrationId é obrigatório');
    }

    // Buscar sessão no banco e verificar status no WAHA
    const sessions = await this.wahaIntegrationService.getAllSessions(
      credentialId,
      user?.id,
    );

    // Como o modelo WhatsAppSession foi removido, retornar erro
    throw new BadRequestException('Modelo WhatsAppSession foi removido - funcionalidade não disponível');
  }

  @Delete(':sessionId')
  @ApiOperation({ summary: 'Deletar uma sessão' })
  @ApiParam({
    name: 'sessionId',
    description: 'ID da sessão',
  })
  @ApiQuery({
    name: 'credentialId',
    description: 'ID da integração',
    required: true,
  })
  @ApiResponse({
    status: 200,
    description: 'Sessão deletada com sucesso',
  })
  async deleteSession(
    @CurrentUser() user: any,
    @Param('sessionId') sessionId: string,
    @Query('credentialId') credentialId: string,
  ) {
    console.log('🔄 Controller: deleteSession chamado');
    console.log('🔄 SessionId:', sessionId);
    console.log('🔄 IntegrationId:', credentialId);

    if (!credentialId) {
      throw new BadRequestException('IntegrationId é obrigatório');
    }

    const result = await this.wahaIntegrationService.deleteSession(
      sessionId,
      credentialId,
      user?.id,
    );

    console.log('✅ Controller: deleteSession retornou:', result);
    return result;
  }

  @Patch(':sessionId/active')
  @ApiOperation({ summary: 'Ativar/desativar uma sessão' })
  @ApiParam({
    name: 'sessionId',
    description: 'ID da sessão',
  })
  @ApiQuery({
    name: 'credentialId',
    description: 'ID da integração',
    required: true,
  })
  @ApiResponse({
    status: 200,
    description: 'Status da sessão alterado',
  })
  async setSessionActive(
    @CurrentUser() user: any,
    @Param('sessionId') sessionId: string,
    @Query('credentialId') credentialId: string,
    @Body() body: { isActive: boolean },
  ) {
    console.log('🔄 Controller: setSessionActive chamado');
    console.log('🔄 SessionId:', sessionId);
    console.log('🔄 IntegrationId:', credentialId);
    console.log('🔄 isActive:', body.isActive);

    if (!credentialId) {
      throw new BadRequestException('IntegrationId é obrigatório');
    }

    if (typeof body.isActive !== 'boolean') {
      throw new BadRequestException('isActive deve ser um boolean');
    }

    const result = await this.wahaIntegrationService.toggleSessionStatus(
      sessionId,
      credentialId,
      body.isActive,
      user?.id,
    );

    console.log('✅ Controller: setSessionActive retornou:', result);
    return result;
  }

  @Get(':sessionId/qr')
  @ApiOperation({ summary: 'Obter QR Code de uma sessão' })
  @ApiParam({
    name: 'sessionId',
    description: 'ID da sessão',
  })
  @ApiQuery({
    name: 'credentialId',
    description: 'ID da integração',
    required: true,
  })
  @ApiResponse({
    status: 200,
    description: 'QR Code gerado',
    schema: {
      example: {
        qrCode: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA...',
        message: 'QR Code gerado com sucesso',
        status: 'QR_READY',
      },
    },
  })
  async getQrCode(
    @CurrentUser() user: any,
    @Param('sessionId') sessionId: string,
    @Query('credentialId') credentialId: string,
  ) {
    console.log('🔄 Controller: getQrCode chamado');
    console.log('🔄 SessionId:', sessionId);
    console.log('🔄 IntegrationId:', credentialId);

    if (!credentialId) {
      throw new BadRequestException('IntegrationId é obrigatório');
    }

    const result = await this.wahaIntegrationService.getSessionQrCode(
      sessionId,
      credentialId,
      user?.id,
    );

    console.log('✅ Controller: getQrCode retornou:', {
      hasQrCode: !!result.qrCode,
      status: result.status,
      message: result.message,
    });

    return result;
  }

  @Post(':sessionId/send')
  @ApiOperation({ summary: 'Enviar mensagem via WhatsApp' })
  @ApiParam({
    name: 'sessionId',
    description: 'ID da sessão',
  })
  @ApiQuery({
    name: 'credentialId',
    description: 'ID da integração',
    required: true,
  })
  @ApiResponse({
    status: 200,
    description: 'Mensagem enviada com sucesso',
    schema: {
      example: {
        success: true,
        messageId: 'msg_123',
        message: 'Mensagem enviada com sucesso',
      },
    },
  })
  async sendMessage(
    @CurrentUser() user: any,
    @Param('sessionId') sessionId: string,
    @Query('credentialId') credentialId: string,
    @Body() body: { to: string; message: string },
  ) {
    console.log('🔄 Controller: sendMessage chamado');
    console.log('🔄 SessionId:', sessionId);
    console.log('🔄 IntegrationId:', credentialId);
    console.log('🔄 To:', body.to);
    console.log('🔄 Message:', body.message?.substring(0, 50) + '...');

    if (!credentialId) {
      throw new BadRequestException('IntegrationId é obrigatório');
    }

    if (!body.to?.trim()) {
      throw new BadRequestException('Destinatário é obrigatório');
    }

    if (!body.message?.trim()) {
      throw new BadRequestException('Mensagem é obrigatória');
    }

    const result = await this.wahaIntegrationService.sendMessage(
      sessionId,
      body.to.trim(),
      body.message.trim(),
      credentialId,
      user?.id,
    );

    console.log('✅ Controller: sendMessage retornou:', result);
    return result;
  }

  @Post(':sessionId/reset')
  @ApiOperation({ summary: 'Resetar uma sessão' })
  @ApiParam({
    name: 'sessionId',
    description: 'ID da sessão',
  })
  @ApiQuery({
    name: 'credentialId',
    description: 'ID da integração',
    required: true,
  })
  @ApiResponse({
    status: 200,
    description: 'Sessão resetada com sucesso',
  })
  async resetSession(
    @CurrentUser() user: any,
    @Param('sessionId') sessionId: string,
    @Query('credentialId') credentialId: string,
  ) {
    console.log('🔄 Controller: resetSession chamado');
    console.log('🔄 SessionId:', sessionId);
    console.log('🔄 IntegrationId:', credentialId);

    if (!credentialId) {
      throw new BadRequestException('IntegrationId é obrigatório');
    }

    // Buscar sessão no banco
    const sessions = await this.wahaIntegrationService.getAllSessions(
      credentialId,
      user?.id,
    );
    // Como o modelo WhatsAppSession foi removido, não podemos verificar sessões
    // const session = sessions.find((s) => s.sessionId === sessionId);

    // if (!session) {
    //   throw new BadRequestException('Sessão não encontrada');
    // }

    // Desativar e reativar a sessão
    await this.wahaIntegrationService.toggleSessionStatus(
      sessionId,
      credentialId,
      false,
      user?.id,
    );
    await this.wahaIntegrationService.toggleSessionStatus(
      sessionId,
      credentialId,
      true,
      user?.id,
    );

    return {
      success: true,
      message: 'Sessão resetada com sucesso',
    };
  }

  @Post(':sessionId/pairing-code')
  @ApiOperation({ summary: 'Solicitar código de pareamento' })
  @ApiParam({
    name: 'sessionId',
    description: 'ID da sessão',
  })
  @ApiQuery({
    name: 'credentialId',
    description: 'ID da integração',
    required: true,
  })
  @ApiResponse({
    status: 200,
    description: 'Código de pareamento gerado',
    schema: {
      example: {
        pairingCode: '123-456-789',
        message: 'Código de pareamento gerado com sucesso',
      },
    },
  })
  async requestPairingCode(
    @CurrentUser() user: any,
    @Param('sessionId') sessionId: string,
    @Query('credentialId') credentialId: string,
    @Body() body: { phoneNumber: string },
  ) {
    console.log('🔄 Controller: requestPairingCode chamado');
    console.log('🔄 SessionId:', sessionId);
    console.log('🔄 IntegrationId:', credentialId);
    console.log('🔄 PhoneNumber:', body.phoneNumber);

    if (!credentialId) {
      throw new BadRequestException('IntegrationId é obrigatório');
    }

    if (!body.phoneNumber?.trim()) {
      throw new BadRequestException('Número de telefone é obrigatório');
    }

    // Buscar sessão no banco
    const sessions = await this.wahaIntegrationService.getAllSessions(
      credentialId,
      user?.id,
    );
    // Como o modelo WhatsAppSession foi removido, não podemos verificar sessões
    // const session = sessions.find((s) => s.sessionId === sessionId);

    // if (!session) {
    //   throw new BadRequestException('Sessão não encontrada');
    // }

    // Por enquanto, retornar um código mock
    // TODO: Implementar integração real com WAHA para pairing code
    const pairingCode = `${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 900) + 100}`;

    return {
      pairingCode,
      message: 'Código de pareamento gerado com sucesso',
    };
  }
}
