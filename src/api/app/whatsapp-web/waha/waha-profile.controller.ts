import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentUser } from '../../../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../../../auth/jwt.auth.guard';
import { WahaProfileService } from './waha-profile.service';

@ApiTags('WAHA Profile')
@Controller('api/apps/waha/profile')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('api-key')
export class WahaProfileController {
  constructor(private readonly wahaProfileService: WahaProfileService) {}

  @Get(':sessionId')
  @ApiOperation({ summary: 'Obter informações do perfil da sessão' })
  @ApiParam({
    name: 'sessionId',
    description: 'ID da sessão',
  })
  @ApiResponse({
    status: 200,
    description: 'Informações do perfil',
    schema: {
      example: {
        id: '5511999999999@c.us',
        pushName: 'Meu Nome',
        businessProfile: {
          description: 'Descrição do negócio',
          email: 'contato@empresa.com',
          website: ['https://empresa.com'],
        },
        profilePicture: 'data:image/jpeg;base64,...',
      },
    },
  })
  async getProfile(@Param('sessionId') sessionId: string) {
    console.log('🔄 Controller: getProfile chamado para:', sessionId);
    const result = await this.wahaProfileService.getProfile(sessionId);
    console.log('✅ Controller: getProfile retornou:', result);
    return result;
  }

  @Put(':sessionId/push-name')
  @ApiOperation({ summary: 'Atualizar nome de exibição do perfil' })
  @ApiParam({
    name: 'sessionId',
    description: 'ID da sessão',
  })
  @ApiResponse({
    status: 200,
    description: 'Nome atualizado com sucesso',
  })
  async updatePushName(
    @Param('sessionId') sessionId: string,
    @Body() body: { pushName: string },
  ) {
    console.log('🔄 Controller: updatePushName chamado para:', sessionId);
    console.log('🔄 PushName:', body.pushName);

    if (!body.pushName?.trim()) {
      throw new BadRequestException('Nome de exibição é obrigatório');
    }

    const result = await this.wahaProfileService.updatePushName(
      sessionId,
      body.pushName.trim(),
    );
    console.log('✅ Controller: updatePushName retornou:', result);
    return result;
  }

  @Put(':sessionId/business-profile')
  @ApiOperation({ summary: 'Atualizar perfil de negócio' })
  @ApiParam({
    name: 'sessionId',
    description: 'ID da sessão',
  })
  @ApiResponse({
    status: 200,
    description: 'Perfil de negócio atualizado com sucesso',
  })
  async updateBusinessProfile(
    @Param('sessionId') sessionId: string,
    @Body() body: { businessProfile: any },
  ) {
    console.log(
      '🔄 Controller: updateBusinessProfile chamado para:',
      sessionId,
    );
    console.log('🔄 BusinessProfile:', body.businessProfile);

    if (!body.businessProfile) {
      throw new BadRequestException('Perfil de negócio é obrigatório');
    }

    const result = await this.wahaProfileService.updateBusinessProfile(
      sessionId,
      body.businessProfile,
    );
    console.log('✅ Controller: updateBusinessProfile retornou:', result);
    return result;
  }

  @Post(':sessionId/profile-picture')
  @ApiOperation({ summary: 'Atualizar foto do perfil' })
  @ApiParam({
    name: 'sessionId',
    description: 'ID da sessão',
  })
  @ApiResponse({
    status: 200,
    description: 'Foto do perfil atualizada com sucesso',
  })
  async updateProfilePicture(
    @Param('sessionId') sessionId: string,
    @Body() body: { image: string; type?: string },
  ) {
    console.log('🔄 Controller: updateProfilePicture chamado para:', sessionId);
    console.log('🔄 Image type:', body.type);

    if (!body.image?.trim()) {
      throw new BadRequestException('Imagem é obrigatória');
    }

    const result = await this.wahaProfileService.updateProfilePicture(
      sessionId,
      body.image.trim(),
      body.type || 'image/jpeg',
    );
    console.log('✅ Controller: updateProfilePicture retornou:', result);
    return result;
  }

  @Get(':sessionId/profile-picture')
  @ApiOperation({ summary: 'Obter foto do perfil' })
  @ApiParam({
    name: 'sessionId',
    description: 'ID da sessão',
  })
  @ApiResponse({
    status: 200,
    description: 'Foto do perfil',
  })
  async getProfilePicture(@Param('sessionId') sessionId: string) {
    console.log('🔄 Controller: getProfilePicture chamado para:', sessionId);
    const result = await this.wahaProfileService.getProfilePicture(sessionId);
    console.log('✅ Controller: getProfilePicture retornou');
    return result;
  }

  @Post(':sessionId/status')
  @ApiOperation({ summary: 'Criar status' })
  @ApiParam({
    name: 'sessionId',
    description: 'ID da sessão',
  })
  @ApiResponse({
    status: 200,
    description: 'Status criado com sucesso',
  })
  async createStatus(
    @Param('sessionId') sessionId: string,
    @Body() body: { type: string; content: any },
  ) {
    console.log('🔄 Controller: createStatus chamado para:', sessionId);
    console.log('🔄 Type:', body.type);
    console.log('🔄 Content:', body.content);

    if (!body.type?.trim()) {
      throw new BadRequestException('Tipo do status é obrigatório');
    }

    if (!body.content) {
      throw new BadRequestException('Conteúdo do status é obrigatório');
    }

    const result = await this.wahaProfileService.createStatus(
      sessionId,
      body.type.trim(),
      body.content,
    );
    console.log('✅ Controller: createStatus retornou:', result);
    return result;
  }

  @Get(':sessionId/status')
  @ApiOperation({ summary: 'Obter status' })
  @ApiParam({
    name: 'sessionId',
    description: 'ID da sessão',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de status',
  })
  async getStatus(@Param('sessionId') sessionId: string) {
    console.log('🔄 Controller: getStatus chamado para:', sessionId);
    const result = await this.wahaProfileService.getStatus(sessionId);
    console.log('✅ Controller: getStatus retornou:', result);
    return result;
  }

  @Post(':sessionId/contacts')
  @ApiOperation({ summary: 'Criar contato' })
  @ApiParam({
    name: 'sessionId',
    description: 'ID da sessão',
  })
  @ApiResponse({
    status: 200,
    description: 'Contato criado com sucesso',
  })
  async createContact(
    @Param('sessionId') sessionId: string,
    @Body() body: { contact: any },
  ) {
    console.log('🔄 Controller: createContact chamado para:', sessionId);
    console.log('🔄 Contact:', body.contact);

    if (!body.contact) {
      throw new BadRequestException('Contato é obrigatório');
    }

    const result = await this.wahaProfileService.createContact(
      sessionId,
      body.contact,
    );
    console.log('✅ Controller: createContact retornou:', result);
    return result;
  }

  @Get(':sessionId/contacts')
  @ApiOperation({ summary: 'Obter contatos' })
  @ApiParam({
    name: 'sessionId',
    description: 'ID da sessão',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de contatos',
  })
  async getContacts(@Param('sessionId') sessionId: string) {
    console.log('🔄 Controller: getContacts chamado para:', sessionId);
    const result = await this.wahaProfileService.getContacts(sessionId);
    console.log('✅ Controller: getContacts retornou:', result);
    return result;
  }

  @Get(':sessionId/contacts/:contactId')
  @ApiOperation({ summary: 'Obter contato específico' })
  @ApiParam({
    name: 'sessionId',
    description: 'ID da sessão',
  })
  @ApiParam({
    name: 'contactId',
    description: 'ID do contato',
  })
  @ApiResponse({
    status: 200,
    description: 'Detalhes do contato',
  })
  async getContact(
    @Param('sessionId') sessionId: string,
    @Param('contactId') contactId: string,
  ) {
    console.log(
      '🔄 Controller: getContact chamado para:',
      sessionId,
      contactId,
    );
    const result = await this.wahaProfileService.getContact(
      sessionId,
      contactId,
    );
    console.log('✅ Controller: getContact retornou:', result);
    return result;
  }

  @Put(':sessionId/contacts/:contactId')
  @ApiOperation({ summary: 'Atualizar contato' })
  @ApiParam({
    name: 'sessionId',
    description: 'ID da sessão',
  })
  @ApiParam({
    name: 'contactId',
    description: 'ID do contato',
  })
  @ApiResponse({
    status: 200,
    description: 'Contato atualizado com sucesso',
  })
  async updateContact(
    @Param('sessionId') sessionId: string,
    @Param('contactId') contactId: string,
    @Body() body: { contact: any },
  ) {
    console.log(
      '🔄 Controller: updateContact chamado para:',
      sessionId,
      contactId,
    );
    console.log('🔄 Contact:', body.contact);

    if (!body.contact) {
      throw new BadRequestException('Dados do contato são obrigatórios');
    }

    const result = await this.wahaProfileService.updateContact(
      sessionId,
      contactId,
      body.contact,
    );
    console.log('✅ Controller: updateContact retornou:', result);
    return result;
  }

  @Post(':sessionId/chats')
  @ApiOperation({ summary: 'Criar chat' })
  @ApiParam({
    name: 'sessionId',
    description: 'ID da sessão',
  })
  @ApiResponse({
    status: 200,
    description: 'Chat criado com sucesso',
  })
  async createChat(
    @Param('sessionId') sessionId: string,
    @Body() body: { chat: any },
  ) {
    console.log('🔄 Controller: createChat chamado para:', sessionId);
    console.log('🔄 Chat:', body.chat);

    if (!body.chat) {
      throw new BadRequestException('Dados do chat são obrigatórios');
    }

    const result = await this.wahaProfileService.createChat(
      sessionId,
      body.chat,
    );
    console.log('✅ Controller: createChat retornou:', result);
    return result;
  }

  @Get(':sessionId/chats')
  @ApiOperation({ summary: 'Obter chats' })
  @ApiParam({
    name: 'sessionId',
    description: 'ID da sessão',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de chats',
  })
  async getChats(@Param('sessionId') sessionId: string) {
    console.log('🔄 Controller: getChats chamado para:', sessionId);
    const result = await this.wahaProfileService.getChats(sessionId);
    console.log('✅ Controller: getChats retornou:', result);
    return result;
  }

  @Get(':sessionId/chats/:chatId')
  @ApiOperation({ summary: 'Obter chat específico' })
  @ApiParam({
    name: 'sessionId',
    description: 'ID da sessão',
  })
  @ApiParam({
    name: 'chatId',
    description: 'ID do chat',
  })
  @ApiResponse({
    status: 200,
    description: 'Detalhes do chat',
  })
  async getChat(
    @Param('sessionId') sessionId: string,
    @Param('chatId') chatId: string,
  ) {
    console.log('🔄 Controller: getChat chamado para:', sessionId, chatId);
    const result = await this.wahaProfileService.getChat(sessionId, chatId);
    console.log('✅ Controller: getChat retornou:', result);
    return result;
  }
}
