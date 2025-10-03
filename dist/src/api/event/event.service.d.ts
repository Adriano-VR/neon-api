import { Event } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import { QueryParserService } from 'src/query-parser/query-parser.service';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { ModelQuery } from 'src/types/infTypes';
import { CreateEventDto } from './dto/create-event';
import { UpdateEventType } from './dto/update-event';
export declare class EventService {
    private readonly eventRepository;
    private readonly queryParserService;
    private readonly prisma;
    constructor(eventRepository: GenericRepositoryMethod<Event>, queryParserService: QueryParserService, prisma: PrismaService);
    create(createEventDto: CreateEventDto): Promise<Event>;
    findAll(query: ModelQuery<'Event'>): Promise<Event[] | {
        data: Event[];
        count: number;
    }>;
    findOne(id: string): Promise<Event>;
    update(id: string, updateEventDto: UpdateEventType): Promise<Event>;
    remove(id: string): Promise<Event>;
    hardDelete(id: string): Promise<Event>;
    count(query?: ModelQuery<'Event'>): Promise<number>;
    exists(where: any): Promise<boolean>;
}
