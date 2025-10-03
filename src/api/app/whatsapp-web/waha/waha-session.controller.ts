import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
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
import { WahaSessionService } from './waha-session.service';

@ApiTags('WAHA Sessions')
@Controller('waha/sessions')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('api-key')
export class WahaSessionController {
  constructor(private readonly wahaSessionService: WahaSessionService) {}

  @Get()
  @ApiOperation({ summary: 'Listar todas as sessões do WAHA' })
  @ApiResponse({
    status: 200,
    description: 'Lista de sessões',
    schema: {
      example: [
        {
          id: 'session_01k3m33bnc4yenyj4hkat0ks44',
          name: 'default',
          status: 'WORKING',
          engine: 'WEBJS',
          createdAt: '2024-01-01T00:00:00.000Z',
          updatedAt: '2024-01-01T00:00:00.000Z',
        },
      ],
    },
  })
  async listSessions() {
    console.log('🔄 Controller: listSessions chamado');
    const result = await this.wahaSessionService.listSessions();
    console.log(
      '✅ Controller: listSessions retornou:',
      result.length,
      'sessões',
    );
    return result;
  }

  @Get(':sessionId')
  @ApiOperation({ summary: 'Obter detalhes de uma sessão específica' })
  @ApiParam({
    name: 'sessionId',
    description: 'ID da sessão',
  })
  @ApiResponse({
    status: 200,
    description: 'Detalhes da sessão',
  })
  async getSession(@Param('sessionId') sessionId: string) {
    console.log('🔄 Controller: getSession chamado para:', sessionId);
    const result = await this.wahaSessionService.getSession(sessionId);
    console.log('✅ Controller: getSession retornou:', result);
    return result;
  }

  @Post()
  @ApiOperation({ summary: 'Criar nova sessão' })
  @ApiResponse({
    status: 201,
    description: 'Sessão criada com sucesso',
  })
  async createSession(@Body() body: { name: string; config?: any }) {
    console.log('🔄 Controller: createSession chamado');
    console.log('🔄 Body:', body);

    if (!body.name?.trim()) {
      throw new BadRequestException('Nome da sessão é obrigatório');
    }

    const result = await this.wahaSessionService.createSession(
      body.name,
      body.config,
    );
    console.log('✅ Controller: createSession retornou:', result);
    return result;
  }

  @Post(':sessionId')
  @ApiOperation({ summary: 'Atualizar configuração de uma sessão' })
  @ApiParam({
    name: 'sessionId',
    description: 'ID da sessão',
  })
  @ApiResponse({
    status: 200,
    description: 'Sessão atualizada com sucesso',
  })
  async updateSession(
    @Param('sessionId') sessionId: string,
    @Body() body: { config: any },
  ) {
    console.log('🔄 Controller: updateSession chamado para:', sessionId);
    console.log('🔄 Config:', body.config);

    const result = await this.wahaSessionService.updateSession(
      sessionId,
      body.config,
    );
    console.log('✅ Controller: updateSession retornou:', result);
    return result;
  }

  @Delete(':sessionId')
  @ApiOperation({ summary: 'Deletar uma sessão' })
  @ApiParam({
    name: 'sessionId',
    description: 'ID da sessão',
  })
  @ApiResponse({
    status: 200,
    description: 'Sessão deletada com sucesso',
  })
  async deleteSession(@Param('sessionId') sessionId: string) {
    console.log('🔄 Controller: deleteSession chamado para:', sessionId);
    const result = await this.wahaSessionService.deleteSession(sessionId);
    console.log('✅ Controller: deleteSession retornou:', result);
    return result;
  }

  @Post(':sessionId/start')
  @ApiOperation({ summary: 'Iniciar uma sessão' })
  @ApiParam({
    name: 'sessionId',
    description: 'ID da sessão',
  })
  @ApiResponse({
    status: 200,
    description: 'Sessão iniciada com sucesso',
  })
  async startSession(@Param('sessionId') sessionId: string) {
    console.log('🔄 Controller: startSession chamado para:', sessionId);
    const result = await this.wahaSessionService.startSession(sessionId);
    console.log('✅ Controller: startSession retornou:', result);
    return result;
  }

  @Post(':sessionId/stop')
  @ApiOperation({ summary: 'Parar uma sessão' })
  @ApiParam({
    name: 'sessionId',
    description: 'ID da sessão',
  })
  @ApiResponse({
    status: 200,
    description: 'Sessão parada com sucesso',
  })
  async stopSession(@Param('sessionId') sessionId: string) {
    console.log('🔄 Controller: stopSession chamado para:', sessionId);
    const result = await this.wahaSessionService.stopSession(sessionId);
    console.log('✅ Controller: stopSession retornou:', result);
    return result;
  }

  @Post(':sessionId/restart')
  @ApiOperation({ summary: 'Reiniciar uma sessão' })
  @ApiParam({
    name: 'sessionId',
    description: 'ID da sessão',
  })
  @ApiResponse({
    status: 200,
    description: 'Sessão reiniciada com sucesso',
  })
  async restartSession(@Param('sessionId') sessionId: string) {
    console.log('🔄 Controller: restartSession chamado para:', sessionId);
    const result = await this.wahaSessionService.restartSession(sessionId);
    console.log('✅ Controller: restartSession retornou:', result);
    return result;
  }

  @Post(':sessionId/logout')
  @ApiOperation({ summary: 'Fazer logout de uma sessão' })
  @ApiParam({
    name: 'sessionId',
    description: 'ID da sessão',
  })
  @ApiResponse({
    status: 200,
    description: 'Logout realizado com sucesso',
  })
  async logoutSession(@Param('sessionId') sessionId: string) {
    console.log('🔄 Controller: logoutSession chamado para:', sessionId);
    const result = await this.wahaSessionService.logoutSession(sessionId);
    console.log('✅ Controller: logoutSession retornou:', result);
    return result;
  }

  @Get(':sessionId/screenshot')
  @ApiOperation({ summary: 'Obter screenshot da sessão' })
  @ApiParam({
    name: 'sessionId',
    description: 'ID da sessão',
  })
  @ApiQuery({
    name: 'format',
    description: 'Formato da imagem (binary ou base64)',
    required: false,
  })
  @ApiResponse({
    status: 200,
    description: 'Screenshot da sessão',
  })
  async getScreenshot(
    @Param('sessionId') sessionId: string,
    @Query('format') format: string = 'binary',
  ) {
    console.log('🔄 Controller: getScreenshot chamado para:', sessionId);
    console.log('🔄 Format:', format);
    const result = await this.wahaSessionService.getScreenshot(
      sessionId,
      format,
    );
    console.log('✅ Controller: getScreenshot retornou');
    return result;
  }

  @Get(':sessionId/me')
  @ApiOperation({ summary: 'Obter informações do perfil da sessão' })
  @ApiParam({
    name: 'sessionId',
    description: 'ID da sessão',
  })
  @ApiResponse({
    status: 200,
    description: 'Informações do perfil',
  })
  async getMe(@Param('sessionId') sessionId: string) {
    console.log('🔄 Controller: getMe chamado para:', sessionId);
    const result = await this.wahaSessionService.getMe(sessionId);
    console.log('✅ Controller: getMe retornou:', result);
    return result;
  }

  @Get(':sessionId/qr')
  @ApiOperation({ summary: 'Obter QR Code da sessão' })
  @ApiParam({
    name: 'sessionId',
    description: 'ID da sessão',
  })
  @ApiQuery({
    name: 'format',
    description: 'Formato do QR Code (binary, base64, raw)',
    required: false,
  })
  @ApiResponse({
    status: 200,
    description: 'QR Code da sessão',
  })
  async getQRCode(
    @Param('sessionId') sessionId: string,
    @Query('format') format: string = 'binary',
  ) {
    console.log('🔄 Controller: getQRCode chamado para:', sessionId);
    console.log('🔄 Format:', format);
    const result = await this.wahaSessionService.getQRCode(sessionId, format);
    console.log('✅ Controller: getQRCode retornou');
    return result;
  }

  @Post(':sessionId/auth/request-code')
  @ApiOperation({ summary: 'Solicitar código de pareamento' })
  @ApiParam({
    name: 'sessionId',
    description: 'ID da sessão',
  })
  @ApiResponse({
    status: 200,
    description: 'Código de pareamento gerado',
    schema: {
      example: {
        code: 'ABCD-ABCD',
      },
    },
  })
  async requestPairingCode(
    @Param('sessionId') sessionId: string,
    @Body() body: { phoneNumber: string },
  ) {
    console.log('🔄 Controller: requestPairingCode chamado para:', sessionId);
    console.log('🔄 PhoneNumber:', body.phoneNumber);

    if (!body.phoneNumber?.trim()) {
      throw new BadRequestException('Número de telefone é obrigatório');
    }

    const result = await this.wahaSessionService.requestPairingCode(
      sessionId,
      body.phoneNumber,
    );
    console.log('✅ Controller: requestPairingCode retornou:', result);
    return result;
  }
}
