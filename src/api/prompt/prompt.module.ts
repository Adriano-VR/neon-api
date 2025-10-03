import { Module } from '@nestjs/common';
import { Prompt } from 'prisma/types';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { GenericPrismaRepository } from 'src/repositories/prisma/generic-prisma-repository';
import { PrismaModule } from '../../prisma/prisma.module';
import { PrismaService } from '../../prisma/prisma.service';
import { QueryParserModule } from '../../query-parser/query-parser.module';
import { PromptController } from './prompt.controller';
import { PromptService } from './prompt.service';

@Module({
  imports: [PrismaModule, QueryParserModule],
  controllers: [PromptController],
  providers: [
    PromptService,
    {
      provide: GenericRepositoryMethod<Prompt>,
      useFactory: (prisma: PrismaService) =>
        new GenericPrismaRepository<Prompt, 'Prompt'>('Prompt', prisma),
      inject: [PrismaService],
    },
  ],
  exports: [PromptService],
})
export class PromptModule {}
