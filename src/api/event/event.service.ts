import {
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { Event } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import { QueryParserService } from 'src/query-parser/query-parser.service';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { ModelQuery } from 'src/types/infTypes';
import { CreateEventDto } from './dto/create-event';
import { UpdateEventType } from './dto/update-event';

@Injectable()
export class EventService {
    constructor(
        private readonly eventRepository: GenericRepositoryMethod<Event>,
        private readonly queryParserService: QueryParserService,
        private readonly prisma: PrismaService,
    ) { }

    async create(
        createEventDto: CreateEventDto,
    ): Promise<Event> {

        const data = {
            ...createEventDto
        }


        try {
            const result = await this.eventRepository.create(data);
            console.log('✅ EventService - Evento criado com sucesso:', result.id);
            return result;
        } catch (error) {
            console.error('❌ EventService - Erro no repositório:', error);
            throw error;
        }
    }

    async findAll(
        query: ModelQuery<'Event'>,
    ): Promise<Event[] | { data: Event[]; count: number }> {
        const parsedQuery = this.queryParserService.parseQuery(query);
        return this.eventRepository.findWithQuery(parsedQuery);
    }

    async findOne(id: string): Promise<Event> {
        const event = await this.eventRepository.findById(id);
        if (!event) {
            throw new NotFoundException(`Evento com ID ${id} não encontrado`);
        }
        return event;
    }

    async update(id: string, updateEventDto: UpdateEventType): Promise<Event> {
        // Verificar se o evento existe
        await this.findOne(id);

        console.log(updateEventDto, 'updateEventDto');

        return this.eventRepository.update(id, updateEventDto);
    }

    async remove(id: string): Promise<Event> {
        // Verificar se o evento existe
        await this.findOne(id);
        return this.eventRepository.hardDelete(id);
    }

    async hardDelete(id: string): Promise<Event> {
        // Verificar se o evento existe
        await this.findOne(id);
        return this.eventRepository.delete(id);
    }

    async count(query?: ModelQuery<'Event'>): Promise<number> {
        const parsedQuery = this.queryParserService.parseQuery(query);

        console.log(query, 'ORIGINAL QUERY - COUNT - EVENT');
        console.log(parsedQuery, 'PARSED QUERY - COUNT - EVENT');
        return this.eventRepository.count(parsedQuery);
    }

    async exists(where: any): Promise<boolean> {
        return this.eventRepository.exists(where);
    }
}