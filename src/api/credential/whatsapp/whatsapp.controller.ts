// /// jamais fazer update nas sessões, nem ativar e desativar, apenas criar e deletar

// import {
//   BadRequestException,
//   Body,
//   Controller,
//   Delete,
//   Get,
//   HttpCode,
//   HttpStatus,
//   Param,
//   Post,
//   Query,
//   UseGuards
// } from '@nestjs/common';
// import {
//   ApiBearerAuth,
//   ApiOperation,
//   ApiParam,
//   ApiQuery,
//   ApiResponse,
//   ApiTags,
// } from '@nestjs/swagger';
// import { CurrentUser } from '../../../common/decorators/current-user.decorator';

// import { JwtAuthGuard } from '../../../auth/jwt.auth.guard';
// import { CreateSessionDto } from './dto/create-session.dto';
// import { PairingCodeDto } from './dto/pairing-code.dto';
// import { SendMessageDto } from './dto/send-message.dto';
// import { WhatsappService } from './whatsapp.service';

// @ApiTags('Sessions')
// @Controller('sessions')
// @UseGuards(JwtAuthGuard)
// @ApiBearerAuth('api-key')
// export class WhatsappController {
//   constructor(private whatsappService: WhatsappService) { }

//   @Get()
//   @ApiOperation({ summary: 'Obter todas as sessões do usuário' })
//   @ApiQuery({
//     name: 'credentialId',
//     description: 'ID da integração',
//     required: true,
//   })
//   @ApiResponse({
//     status: 200,
//     description: 'Lista de sessões',
//     schema: {
//       example: [
//         {
//           id: 'session123',
//           sessionId: 'uuid-session-id',
//           name: 'Minha Sessão Principal',
//           status: 'CONNECTED',
//           phoneNumber: '5511999999999',
//           createdAt: '2024-01-01T00:00:00.000Z',
//           updatedAt: '2024-01-01T00:00:00.000Z',
//         },
//       ],
//     },
//   })
//   async getAllSessions(
//     @CurrentUser() user: any,
//     @Query('credentialId') credentialId: string,
//   ) {
//     console.log(
//       '🔄 Controller: getAllSessions chamado para credentialId:',
//       credentialId,
//     );
//     console.log('🔄 User ID:', user?.id);
//     const result = await this.whatsappService.getAllSessions(
//       credentialId,
//       user?.id,
//     );
//     console.log('✅ Controller: getAllSessions retornou:', result);
//     return result;
//   }

//   @Post()
//   @ApiOperation({ summary: 'Criar nova sessão WhatsApp' })
//   async createSession(
//     @CurrentUser() user: any,
//     @Query('credentialId') credentialId: string,
//     @Body() createSessionDto: CreateSessionDto,
//   ) {
//     console.log('🔄 Controller: createSession chamado');
//     console.log('🔄 User ID:', user?.id);
//     console.log('🔄 CredentialId recebido:', credentialId);
//     console.log('🔄 CreateSessionDto:', createSessionDto);

//     if (!credentialId) {
//       console.log('❌ Controller: CredentialId é obrigatório');
//       throw new BadRequestException('CredentialId é obrigatório');
//     }

//     if (!createSessionDto.name?.trim()) {
//       console.log('❌ Controller: Nome da sessão é obrigatório');
//       throw new BadRequestException('Nome da sessão é obrigatório');
//     }

//     console.log(
//       '✅ Controller: Chamando service.createSession com verificação de autorização',
//     );
//     const result = await this.whatsappService.createSession(
//       credentialId,
//       createSessionDto.name.trim(),
//       user?.id,
//     );
//     console.log('✅ Controller: Resultado:', result);
//     return result;
//   }

//   @Get(':sessionId')
//   @ApiOperation({ summary: 'Obter detalhes de uma sessão' })
//   @ApiParam({ name: 'sessionId', description: 'ID da sessão' })
//   @ApiQuery({
//     name: 'credentialId',
//     description: 'ID da integração',
//     required: true,
//   })
//   @ApiResponse({
//     status: 200,
//     description: 'Detalhes da sessão',
//     schema: {
//       example: {
//         id: 'session123',
//         sessionId: 'uuid-session-id',
//         name: 'Minha Sessão Principal',
//         status: 'CONNECTED',
//         phoneNumber: '5511999999999',
//         isActive: true,
//         qrCode: null,
//         createdAt: '2024-01-01T00:00:00.000Z',
//         updatedAt: '2024-01-01T00:00:00.000Z',
//       },
//     },
//   })
//   @ApiResponse({ status: 404, description: 'Sessão não encontrada' })
//   async getSessionDetails(
//     @CurrentUser() user: any,
//     @Param('sessionId') sessionId: string,
//     @Query('credentialId') credentialId: string,
//   ) {
//     return this.whatsappService.getSessionDetails(credentialId, sessionId);
//   }

//   @Delete(':sessionId')
//   @HttpCode(HttpStatus.OK)
//   @ApiOperation({ summary: 'Deletar uma sessão' })
//   @ApiParam({ name: 'sessionId', description: 'ID da sessão' })
//   @ApiQuery({
//     name: 'credentialId',
//     description: 'ID da integração',
//     required: true,
//   })
//   @ApiResponse({
//     status: 200,
//     description: 'Sessão deletada com sucesso',
//     schema: {
//       example: {
//         message: 'Sessão deletada com sucesso',
//       },
//     },
//   })
//   @ApiResponse({ status: 404, description: 'Sessão não encontrada' })
//   async deleteSession(
//     @CurrentUser() user: any,
//     @Param('sessionId') sessionId: string,
//     @Query('credentialId') credentialId: string,
//   ) {
//     return this.whatsappService.deleteSession(credentialId, sessionId);
//   }

//   @Get(':sessionId/qr')
//   @ApiOperation({ summary: 'Obter QR code para uma sessão' })
//   @ApiParam({ name: 'sessionId', description: 'ID da sessão' })
//   @ApiQuery({
//     name: 'credentialId',
//     description: 'ID da integração',
//     required: true,
//   })
//   @ApiResponse({
//     status: 200,
//     description: 'QR code da sessão',
//     schema: {
//       example: {
//         qrCode: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA...',
//         status: 'QR_READY',
//       },
//     },
//   })
//   @ApiResponse({ status: 404, description: 'Sessão não encontrada' })
//   @ApiResponse({
//     status: 400,
//     description: 'Sessão não está ativa ou QR não disponível',
//   })
//   async getQrCode(
//     @CurrentUser() user: any,
//     @Param('sessionId') sessionId: string,
//     @Query('credentialId') credentialId: string,
//   ) {
//     return this.whatsappService.getQrCode(credentialId, sessionId);
//   }

//   @Post(':sessionId/pairing-code')
//   @ApiOperation({ summary: 'Solicitar código de pareamento para uma sessão' })
//   @ApiParam({ name: 'sessionId', description: 'ID da sessão' })
//   @ApiQuery({
//     name: 'credentialId',
//     description: 'ID da integração',
//     required: true,
//   })
//   @ApiResponse({
//     status: 200,
//     description: 'Código de pareamento solicitado',
//     schema: {
//       example: {
//         message: 'Código de pareamento enviado para o número informado',
//       },
//     },
//   })
//   @ApiResponse({ status: 404, description: 'Sessão não encontrada' })
//   @ApiResponse({ status: 400, description: 'Sessão não está ativa' })
//   async requestPairingCode(
//     @CurrentUser() user: any,
//     @Param('sessionId') sessionId: string,
//     @Query('credentialId') credentialId: string,
//     @Body() pairingCodeDto: PairingCodeDto,
//   ) {
//     return this.whatsappService.requestPairingCode(
//       credentialId,
//       sessionId,
//       pairingCodeDto,
//     );
//   }

//   @Post(':sessionId/send')
//   @ApiOperation({ summary: 'Enviar mensagem através de uma sessão' })
//   @ApiParam({ name: 'sessionId', description: 'ID da sessão' })
//   @ApiQuery({
//     name: 'credentialId',
//     description: 'ID da integração',
//     required: true,
//   })
//   @ApiResponse({
//     status: 200,
//     description: 'Mensagem enviada com sucesso',
//     schema: {
//       example: {
//         messageId: 'msg_123',
//         status: 'sent',
//         message: 'Mensagem enviada com sucesso',
//       },
//     },
//   })
//   @ApiResponse({ status: 404, description: 'Sessão não encontrada' })
//   @ApiResponse({
//     status: 400,
//     description: 'Sessão não está ativa ou conectada',
//   })
//   async sendMessage(
//     @CurrentUser() user: any,
//     @Param('sessionId') sessionId: string,
//     @Query('credentialId') credentialId: string,
//     @Body() sendMessageDto: SendMessageDto,
//   ) {
//     console.log('📤 Controller: sendMessage chamado', {
//       sessionId,
//       credentialId,
//       user: user?.id,
//       sendMessageDto: {
//         to: sendMessageDto.to,
//         messageLength: sendMessageDto.message.length,
//         messagePreview:
//           sendMessageDto.message.substring(0, 50) +
//           (sendMessageDto.message.length > 50 ? '...' : ''),
//       },
//     });

//     if (!credentialId) {
//       console.error('❌ Controller: CredentialId não fornecido');
//       throw new BadRequestException('CredentialId é obrigatório');
//     }

//     return this.whatsappService.sendMessage(
//       credentialId,
//       sessionId,
//       sendMessageDto,
//     );
//   }
// }
