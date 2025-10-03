import { Module } from '@nestjs/common';
import { Tag } from 'prisma/types';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { GenericPrismaRepository } from 'src/repositories/prisma/generic-prisma-repository';
import { PrismaModule } from '../../prisma/prisma.module';
import { PrismaService } from '../../prisma/prisma.service';
import { QueryParserModule } from '../../query-parser/query-parser.module';
import { TagController } from './tag.controller';
import { TagService } from './tag.service';

@Module({
  imports: [PrismaModule, QueryParserModule],
  controllers: [TagController],
  providers: [
    TagService,
    {
      provide: GenericRepositoryMethod<Tag>,
      useFactory: (prisma: PrismaService) =>
        new GenericPrismaRepository<Tag, 'Tag'>('Tag', prisma),
      inject: [PrismaService],
    },
  ],
  exports: [TagService],
})
export class TagModule {}
