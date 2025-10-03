import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/jwt.auth.guard';

@ApiTags('WhatsApp Sessions')
@Controller('whatsappSessions')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('api-key')
export class WhatsappSessionsController {
  constructor(/* private readonly whatsappService: WhatsappService */) {}

  /**
   * GET /whatsappSessions/:id
   * Obter sessão por ID
   */
  @Get(':id')
  @ApiOperation({ summary: 'Obter sessão WhatsApp por ID' })
  @ApiParam({ name: 'id', description: 'ID da sessão' })
  @ApiResponse({ status: 200, description: 'Sessão encontrada' })
  @ApiResponse({ status: 404, description: 'Sessão não encontrada' })
  async findOne(@Param('id') id: string) {
    // console.log('🔄 WhatsappSessionsController - Buscando sessão:', id);

    // // Buscar a sessão no banco de dados
    // const session = await this.whatsappService.findSessionById(id);

    // if (!session) {
    //   throw new Error('Sessão não encontrada');
    // }

    // return session;
    return {
      message: 'WhatsApp service is deprecated',
      status: 'deprecated',
      id,
    };
  }

  /**
   * PATCH /whatsappSessions/:id
   * Atualizar sessão WhatsApp
   */
  @Patch(':id')
  @ApiOperation({ summary: 'Atualizar sessão WhatsApp' })
  @ApiParam({ name: 'id', description: 'ID da sessão' })
  @ApiResponse({ status: 200, description: 'Sessão atualizada com sucesso' })
  @ApiResponse({ status: 404, description: 'Sessão não encontrada' })
  async update(
    @Param('id') id: string,
    @Body() updateData: { isActive?: boolean; [key: string]: any },
  ) {
    // console.log('🔄 WhatsappSessionsController - Atualizando sessão:', id);
    // console.log('📦 Dados de atualização:', updateData);

    // try {
    //   // Buscar a sessão para obter o credentialId
    //   const session = await this.whatsappService.findSessionById(id);

    //   if (!session) {
    //     throw new Error('Sessão não encontrada');
    //   }

    //   // Para outras atualizações, usar o método genérico
    //   const result = await this.whatsappService.updateSession(id, updateData);

    //   console.log('✅ Sessão atualizada com sucesso:', result);
    //   return result;

    // } catch (error) {
    //   console.error('❌ Erro ao atualizar sessão:', error);
    //   throw error;
    // }
    return {
      message: 'WhatsApp service is deprecated',
      status: 'deprecated',
      id,
      updateData,
    };
  }

  /**
   * DELETE /whatsappSessions/:id
   * Deletar sessão WhatsApp
   */
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Deletar sessão WhatsApp' })
  @ApiParam({ name: 'id', description: 'ID da sessão' })
  @ApiResponse({ status: 200, description: 'Sessão deletada com sucesso' })
  @ApiResponse({ status: 404, description: 'Sessão não encontrada' })
  async delete(@Param('id') id: string) {
    // console.log('🔄 WhatsappSessionsController - Deletando sessão:', id);

    // try {
    //   const session = await this.whatsappService.findSessionById(id);

    //   if (!session) {
    //     throw new Error('Sessão não encontrada');
    //   }

    //   const result = await this.whatsappService.deleteSession(
    //     session.credentialId,
    //     session.sessionId
    //   );

    //   console.log('✅ Sessão deletada com sucesso:', result);
    //   return result;

    // } catch (error) {
    //   console.error('❌ Erro ao deletar sessão:', error);
    //   throw error;
    // }
    return {
      message: 'WhatsApp service is deprecated',
      status: 'deprecated',
      id,
    };
  }
}
