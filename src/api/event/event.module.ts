import { Module } from '@nestjs/common';
import { Event } from '@prisma/client';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { GenericPrismaRepository } from 'src/repositories/prisma/generic-prisma-repository';
import { PrismaModule } from '../../prisma/prisma.module';
import { PrismaService } from '../../prisma/prisma.service';
import { QueryParserModule } from '../../query-parser/query-parser.module';
import { EventController } from './event.controller';
import { EventService } from './event.service';

@Module({
    imports: [PrismaModule, QueryParserModule],
    controllers: [EventController],
    providers: [
        EventService,
        {
            provide: GenericRepositoryMethod<Event>,
            useFactory: (prisma: PrismaService) =>
                new GenericPrismaRepository<Event, 'Event'>('Event', prisma),
            inject: [PrismaService],
        },
    ],
    exports: [EventService],
})
export class EventModule { }