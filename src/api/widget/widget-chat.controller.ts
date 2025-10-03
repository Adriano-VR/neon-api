import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  Header,
  BadRequestException,
  NotFoundException,
  Req,
  Res,
} from '@nestjs/common';
import { Response } from 'express';
import { WidgetChatService } from './widget-chat.service';

interface WidgetChatRequest {
  message: string;
  agentId: string;
  userId: string;
  threadId?: string;
  isWidget?: boolean;
}

/**
 * Controller para chat do widget
 * Permite acesso público ao chat sem autenticação
 */
@Controller('widget/chat')
export class WidgetChatController {
  constructor(
    private readonly widgetChatService: WidgetChatService
  ) {}

  /**
   * POST /widget/chat/stream
   * Endpoint para streaming de chat do widget (público)
   */
  @Post('stream')
  @HttpCode(HttpStatus.OK)
  @Header('Access-Control-Allow-Origin', '*')
  @Header('Access-Control-Allow-Methods', 'POST, OPTIONS')
  @Header('Access-Control-Allow-Headers', 'Content-Type')
  async streamChat(@Body() body: WidgetChatRequest, @Req() req: any, @Res() res: Response) {
    try {
      console.log('🎨 WidgetChatController - Iniciando chat do widget:', {
        agentId: body.agentId,
        userId: body.userId,
        messageLength: body.message?.length,
        threadId: body.threadId,
        isWidget: body.isWidget,
        bodyKeys: Object.keys(body),
      });

      // Validar dados obrigatórios
      if (!body.message || !body.agentId || !body.userId) {
        throw new BadRequestException('Mensagem, agentId e userId são obrigatórios');
      }

      // Configurar headers para streaming
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Headers', 'Cache-Control');

      // Processar chat usando o serviço
      await this.widgetChatService.processWidgetChat(body, req, res);

    } catch (error) {
      console.error('❌ WidgetChatController - Erro no chat do widget:', error);
      
      const errorMessage = {
        type: 'ERROR',
        error: error.message || 'Erro interno do servidor',
      };

      res.write(`data: ${JSON.stringify(errorMessage)}\n\n`);
      res.end();
    }
  }

}
