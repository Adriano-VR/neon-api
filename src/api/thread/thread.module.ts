import { Module } from '@nestjs/common';
import { Thread } from 'prisma/types';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { GenericPrismaRepository } from 'src/repositories/prisma/generic-prisma-repository';
import { PrismaModule } from '../../prisma/prisma.module';
import { PrismaService } from '../../prisma/prisma.service';
import { QueryParserModule } from '../../query-parser/query-parser.module';
import { ThreadController } from './thread.controller';
import { ThreadService } from './thread.service';

@Module({
  imports: [PrismaModule, QueryParserModule],
  controllers: [ThreadController],
  providers: [
    ThreadService,
    {
      provide: GenericRepositoryMethod<Thread>,
      useFactory: (prisma: PrismaService) =>
        new GenericPrismaRepository<Thread, 'Thread'>('Thread', prisma),
      inject: [PrismaService],
    },
  ],
  exports: [ThreadService],
})
export class ThreadModule {}
