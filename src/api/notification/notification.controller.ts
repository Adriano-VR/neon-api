import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from 'src/auth/jwt.auth.guard';
import { ModelQuery } from 'src/types/infTypes';
import { ZodError } from 'zod';
import { NotificationService } from './notification.service';
import { CreateNotificationSchema } from './dto/create-notification';
import { NotificationIdSchema } from './dto/params-notification';
import { UpdateNotificationSchema } from './dto/update-notification';

/**
 * Controller para gerenciamento de notificações
 * Implementa validação Zod em todos os endpoints
 */
@Controller('notifications')
@UseGuards(JwtAuthGuard)
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  /**
   * Método helper para tratar erros de validação Zod
   * Implementa o princípio DRY (Don't Repeat Yourself)
   */
  private handleZodError(error: ZodError) {
    console.error(
      '❌ NotificationController - Erro de validação Zod:',
      error.errors,
    );
    throw new BadRequestException({
      message: 'Dados inválidos',
      errors: error.errors,
    });
  }

  /**
   * GET /notifications
   * Listar todas as notificações com filtros opcionais
   */
  @Get()
  async findAll(@Query() query: any, @Req() req: any) {
    try {
      console.log(
        '🔔 NotificationController - Recebendo requisição para listar notificações',
      );
      console.log('📋 NotificationController - Query recebida:', query);
      console.log('👤 NotificationController - Usuário:', req.user?.id);

      // Adicionar filtro por usuário se não estiver presente
      if (!query.where) {
        query.where = {};
      }

      if (!query.where.profileId) {
        query.where.profileId = req.user?.id;
      }

      const result = await this.notificationService.findAll(query);
      console.log(
        '✅ NotificationController - Notificações encontradas:',
        result.length,
      );

      return result;
    } catch (error) {
      console.error(
        '❌ NotificationController - Erro ao listar notificações:',
        error,
      );
      if (error instanceof ZodError) {
        this.handleZodError(error);
      }
      throw new BadRequestException('Erro ao listar notificações');
    }
  }

  /**
   * GET /notifications/count
   * Contar total de notificações
   */
  @Get('count')
  async count(@Query() query: any, @Req() req: any) {
    try {
      console.log('🔔 NotificationController - Contando notificações');

      if (!query.where) {
        query.where = {};
      }

      if (!query.where.profileId) {
        query.where.profileId = req.user?.id;
      }

      const count = await this.notificationService.count(query);
      console.log('✅ NotificationController - Total de notificações:', count);

      return { count };
    } catch (error) {
      console.error(
        '❌ NotificationController - Erro ao contar notificações:',
        error,
      );
      throw new BadRequestException('Erro ao contar notificações');
    }
  }

  /**
   * GET /notifications/:id
   * Buscar uma notificação específica
   */
  @Get(':id')
  async findOne(@Param() params: any, @Req() req: any) {
    try {
      console.log(
        '🔔 NotificationController - Buscando notificação:',
        params.id,
      );

      const result = await this.notificationService.findOne(
        params.id,
        req.user?.id,
      );
      console.log('✅ NotificationController - Notificação encontrada');

      return result;
    } catch (error) {
      console.error(
        '❌ NotificationController - Erro ao buscar notificação:',
        error,
      );
      if (error.status === HttpStatus.NOT_FOUND) {
        throw error;
      }
      throw new BadRequestException('Erro ao buscar notificação');
    }
  }

  /**
   * POST /notifications
   * Criar uma nova notificação
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createNotificationDto: any, @Req() req: any) {
    try {
      console.log('🔔 NotificationController - Criando nova notificação');
      console.log(
        '📋 NotificationController - Dados recebidos:',
        createNotificationDto,
      );

      const validatedData = CreateNotificationSchema.parse(
        createNotificationDto,
      );

      // Adicionar profileId do usuário autenticado
      validatedData.profileId = req.user?.id;

      const result = await this.notificationService.create(validatedData);
      console.log('✅ NotificationController - Notificação criada com sucesso');

      return result;
    } catch (error) {
      console.error(
        '❌ NotificationController - Erro ao criar notificação:',
        error,
      );
      if (error instanceof ZodError) {
        this.handleZodError(error);
      }
      throw new BadRequestException('Erro ao criar notificação');
    }
  }

  /**
   * PATCH /notifications/:id
   * Atualizar uma notificação
   */
  @Patch(':id')
  async update(
    @Param() params: any,
    @Body() updateNotificationDto: any,
    @Req() req: any,
  ) {
    try {
      console.log(
        '🔔 NotificationController - Atualizando notificação:',
        params.id,
      );

      const validatedData = UpdateNotificationSchema.parse(
        updateNotificationDto,
      );

      const result = await this.notificationService.update(
        params.id,
        validatedData,
        req.user?.id,
      );
      console.log(
        '✅ NotificationController - Notificação atualizada com sucesso',
      );

      return result;
    } catch (error) {
      console.error(
        '❌ NotificationController - Erro ao atualizar notificação:',
        error,
      );
      if (error instanceof ZodError) {
        this.handleZodError(error);
      }
      if (error.status === HttpStatus.NOT_FOUND) {
        throw error;
      }
      throw new BadRequestException('Erro ao atualizar notificação');
    }
  }

  /**
   * PATCH /notifications/:id/read
   * Marcar notificação como lida
   */
  @Patch(':id/read')
  async markAsRead(@Param() params: any, @Req() req: any) {
    try {
      console.log(
        '🔔 NotificationController - Marcando notificação como lida:',
        params.id,
      );

      const result = await this.notificationService.markAsRead(
        params.id,
        req.user?.id,
      );
      console.log('✅ NotificationController - Notificação marcada como lida');

      return result;
    } catch (error) {
      console.error(
        '❌ NotificationController - Erro ao marcar notificação como lida:',
        error,
      );
      if (error.status === HttpStatus.NOT_FOUND) {
        throw error;
      }
      throw new BadRequestException('Erro ao marcar notificação como lida');
    }
  }

  /**
   * PATCH /notifications/read-all
   * Marcar todas as notificações como lidas
   */
  @Patch('read-all')
  async markAllAsRead(@Req() req: any) {
    try {
      console.log(
        '🔔 NotificationController - Marcando todas as notificações como lidas',
      );

      const result = await this.notificationService.markAllAsRead(req.user?.id);
      console.log(
        '✅ NotificationController - Todas as notificações marcadas como lidas',
      );

      return result;
    } catch (error) {
      console.error(
        '❌ NotificationController - Erro ao marcar todas as notificações como lidas:',
        error,
      );
      throw new BadRequestException(
        'Erro ao marcar todas as notificações como lidas',
      );
    }
  }

  /**
   * DELETE /notifications/:id
   * Deletar uma notificação
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param() params: any, @Req() req: any) {
    try {
      console.log(
        '🔔 NotificationController - Deletando notificação:',
        params.id,
      );

      await this.notificationService.remove(params.id, req.user?.id);
      console.log(
        '✅ NotificationController - Notificação deletada com sucesso',
      );
    } catch (error) {
      console.error(
        '❌ NotificationController - Erro ao deletar notificação:',
        error,
      );
      if (error.status === HttpStatus.NOT_FOUND) {
        throw error;
      }
      throw new BadRequestException('Erro ao deletar notificação');
    }
  }
}
