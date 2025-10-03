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
import { CreateEventSchema } from './dto/create-event';
import {
    EventIdSchema,
    EventIdType,
} from './dto/params-event';
import { UpdateEventSchema, UpdateEventType } from './dto/update-event';
import { EventService } from './event.service';

/**
 * Controller para gerenciamento de eventos
 * Implementa validação Zod em todos os endpoints
 */
@Controller('events')
@UseGuards(JwtAuthGuard)
export class EventController {
    constructor(private readonly eventService: EventService) { }

    /**
     * Método helper para tratar erros de validação Zod
     * Implementa o princípio DRY (Don't Repeat Yourself)
     */
    private handleValidationError(error: any): never {
        if (error instanceof ZodError) {
            throw new BadRequestException({
                message: 'Dados de entrada inválidos',
                errors: error.errors.map((err) => ({
                    field: err.path.join('.'),
                    message: err.message,
                })),
            });
        }
        throw error;
    }

    /**
     * POST /events
     * Criar um novo evento com validação Zod
     */
    @Post()
    @HttpCode(HttpStatus.CREATED)
    async create(@Body() body: any, @Req() req: any) {
        try {
            console.log(
                '🚀 EventController - Recebendo requisição para criar evento',
            );
            console.log('📋 EventController - Body recebido:', body);
            console.log('👤 EventController - Request user:', req?.user);

            const validatedData = CreateEventSchema.parse(body);
            console.log('✅ EventController - Dados validados:', validatedData);

            const userId = req?.user?.sub;
            console.log('👤 EventController - User ID extraído:', userId);

            if (!userId) {
                console.error(
                    '❌ EventController - User ID não encontrado na requisição',
                );
                throw new BadRequestException('User ID não encontrado');
            }

            console.log('🚀 EventController - Chamando service para criar evento');
            const result = await this.eventService.create(validatedData);
            console.log('✅ EventController - Evento criado com sucesso:', result.id);

            return result;
        } catch (error) {
            console.error('❌ EventController - Erro ao criar evento:', error);
            if (error instanceof ZodError) {
                throw new BadRequestException({
                    message: 'Dados de entrada inválidos',
                    errors: error.errors.map((err) => ({
                        field: err.path.join('.'),
                        message: err.message,
                    })),
                });
            }
            throw error;
        }
    }

    /**
     * GET /events
     * Listar todos os eventos com filtros opcionais
     */
    @Get()
    async findAll(@Query() query: ModelQuery<'Event'>) {
        return this.eventService.findAll(query);
    }

    /**
     * GET /events/count
     * Contar total de eventos
     */
    @Get('count')
    async count(@Query() query: ModelQuery<'Event'>) {
        return { count: await this.eventService.count(query) };
    }

    /**
     * GET /events/:id
     * Buscar evento por ID com validação Zod
     */
    @Get(':id')
    async findOne(@Param() params: any) {
        try {
            const validatedParams = EventIdSchema.parse(params);
            return this.eventService.findOne(validatedParams.id);
        } catch (error) {
            this.handleValidationError(error);
        }
    }

    /**
     * PATCH /events/:id
     * Atualizar evento com validação Zod
     */
    @Patch(':id')
    async update(@Param() params: EventIdType, @Body() body: UpdateEventType) {
        console.log(
            '🚀 EventController - Recebendo requisição para atualizar evento',
            params.id,
            body,
        );
        console.log('🔍 Tipo do body:', typeof body);
        console.log('🔍 Keys do body:', Object.keys(body));

        try {
            const validatedParams = EventIdSchema.parse(params);

            // Debug: Testar validação passo a passo
            console.log('🔍 Antes da validação UpdateEventSchema');
            const validationResult = UpdateEventSchema.safeParse(body);

            if (!validationResult.success) {
                console.log('❌ Erro na validação:', validationResult.error.errors);
                throw validationResult.error;
            }

            const validatedData = validationResult.data;
            console.log('✅ Validação bem-sucedida. ValidatedData:', validatedData);
            console.log('🔍 Keys do validatedData:', Object.keys(validatedData));

            return this.eventService.update(validatedParams.id, validatedData);
        } catch (error) {
            console.log('🚨 Erro capturado:', error);
            this.handleValidationError(error);
        }
    }

    /**
     * DELETE /events/:id
     * Remover evento (soft delete) com validação Zod
     */
    @Delete(':id')
    @HttpCode(HttpStatus.NO_CONTENT)
    async remove(@Param() params: any) {
        try {
            const validatedParams = EventIdSchema.parse(params);
            await this.eventService.remove(validatedParams.id);
            return { message: 'Evento removido com sucesso' };
        } catch (error) {
            this.handleValidationError(error);
        }
    }

    /**
     * DELETE /events/:id/hard
     * Remover evento permanentemente (hard delete) com validação Zod
     */
    @Delete(':id/hard')
    @HttpCode(HttpStatus.NO_CONTENT)
    async hardDelete(@Param() params: any) {
        try {
            const validatedParams = EventIdSchema.parse(params);
            await this.eventService.hardDelete(validatedParams.id);
            return { message: 'Evento removido permanentemente' };
        } catch (error) {
            this.handleValidationError(error);
        }
    }
}