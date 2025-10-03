import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Response } from 'express';
import { JwtAuthGuard } from 'src/auth/jwt.auth.guard';
import { ChatService } from './chat.service';
import { CreateChatMessageDto } from './dto/create-chat-message.dto';
import { CreateThreadDto } from './dto/create-thread.dto';

@Controller('chat')
@UseGuards(JwtAuthGuard)
export class ChatController {
  constructor(private readonly chatService: ChatService) { }

  @Post('threads')
  async createThread(
    @Body() createThreadDto: CreateThreadDto,
    @Req() req: any,
  ) {
    try {
      const { agentId, title } = createThreadDto;
      const currentUser = req.user;

      console.log('🚀 Criando nova thread:', {
        agentId,
        title,
        currentUser: currentUser,
        userId: currentUser?.id,
      });

      const thread = await this.chatService.createThread(
        agentId,
        currentUser.id,
        title,
      );

      return {
        success: true,
        data: thread,
      };
    } catch (error) {
      console.error('❌ Erro ao criar thread:', error);
      throw new BadRequestException(error.message);
    }
  }

  @Get('threads')
  async getThreads(
    @Query('agentId') agentId: string,
    @Query('userId') userId: string,
    @Req() req: any,
  ) {
    try {
      const currentUser = req.user;

      console.log('📋 Buscando threads:', {
        agentId,
        userId: currentUser.id,
      });

      const threads = await this.chatService.getThreads(
        agentId,
        currentUser.id,
      );

      return {
        success: true,
        data: threads,
      };
    } catch (error) {
      console.error('❌ Erro ao buscar threads:', error);
      throw new BadRequestException(error.message);
    }
  }

  @Get('threads/:threadId')
  async getThreadById(@Param('threadId') threadId: string, @Req() req: any) {
    try {
      const currentUser = req.user;

      console.log('🔍 Buscando thread por ID:', {
        threadId,
        userId: currentUser.id,
      });

      const thread = await this.chatService.getThreadById(
        threadId,
        currentUser.id,
      );

      return {
        success: true,
        data: thread,
      };
    } catch (error) {
      console.error('❌ Erro ao buscar thread por ID:', error);
      throw new BadRequestException(error.message);
    }
  }

  @Get('threads/:threadId/dialogs')
  async getThreadDialogs(@Param('threadId') threadId: string, @Req() req: any) {
    try {
      const currentUser = req.user;

      console.log('📚 Buscando dialogs da thread:', {
        threadId,
        userId: currentUser.id,
      });

      const dialogs = await this.chatService.getThreadDialogs(
        threadId,
        currentUser.id,
      );

      return {
        success: true,
        data: dialogs,
      };
    } catch (error) {
      console.error('❌ Erro ao buscar dialogs da thread:', error);
      throw new BadRequestException(error.message);
    }
  }

  @Post('stream')
  async streamChat(
    @Body() createChatMessageDto: CreateChatMessageDto,
    @Req() req: any,
    @Res() res: Response,
  ) {
    try {
      const { message, agentId, threadId } = createChatMessageDto;
      const currentUser = req.user;

      console.log(createChatMessageDto, "createChatMessageDto init");

      // Validar threadId se fornecido
      if (
        threadId &&
        (threadId === '' || threadId === 'undefined' || threadId === 'null')
      ) {
        console.log('⚠️ threadId inválido detectado, removendo:', threadId);
        createChatMessageDto.threadId = undefined;
      }

      // Validar se threadId é um UUID válido quando fornecido
      if (createChatMessageDto.threadId) {
        const uuidRegex =
          /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
        if (!uuidRegex.test(createChatMessageDto.threadId)) {
          console.log(
            '⚠️ threadId não é um UUID válido:',
            createChatMessageDto.threadId,
          );
          createChatMessageDto.threadId = undefined;
        } else {
          console.log(
            '✅ threadId é um UUID válido:',
            createChatMessageDto.threadId,
          );
        }
      } else {
        console.log('ℹ️ threadId não fornecido, será criada nova thread');
      }

      console.log('🚀 Iniciando chat stream:', {
        agentId,
        userId: currentUser.id,
        threadId: createChatMessageDto.threadId,
        message: message.substring(0, 50) + '...',
        fullBody: createChatMessageDto,
      });

      // Usar o ID do usuário autenticado ao invés do que vem no body
      const authenticatedUserId = currentUser.id;

      // Iniciar streaming
      await this.chatService.streamChatResponse(
        message,
        agentId,
        authenticatedUserId,
        res,
        createChatMessageDto.threadId,
      );
    } catch (error) {
      console.error('❌ Erro no stream do chat:', error);
      throw error;
    }
  }

  @Get('history/:agentId')
  async getChatHistory(
    @Param('agentId') agentId: string,
    @Req() req: any,
    @Query('threadId') threadId?: string,
  ) {
    try {
      const currentUser = req.user;
      const history = await this.chatService.getChatHistory(
        agentId,
        currentUser.id,
        threadId,
      );

      return {
        success: true,
        data: history,
      };
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Delete('history/:agentId')
  async clearChatHistory(@Param('agentId') agentId: string, @Req() req: any) {
    try {
      const currentUser = req.user;
      await this.chatService.clearChatHistory(agentId, currentUser.id);

      return {
        success: true,
        message: 'Histórico limpo com sucesso',
      };
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }


}
