import { Module } from '@nestjs/common';
import { VectorFile } from 'prisma/types';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { GenericPrismaRepository } from 'src/repositories/prisma/generic-prisma-repository';
import { PrismaModule } from '../../prisma/prisma.module';
import { PrismaService } from '../../prisma/prisma.service';
import { QueryParserModule } from '../../query-parser/query-parser.module';
import { VectorFileController } from './vector-file.controller';
import { VectorFileService } from './vector-file.service';

@Module({
  imports: [PrismaModule, QueryParserModule],
  controllers: [VectorFileController],
  providers: [
    VectorFileService,
    {
      provide: GenericRepositoryMethod<VectorFile>,
      useFactory: (prisma: PrismaService) =>
        new GenericPrismaRepository<VectorFile, 'VectorFile'>(
          'VectorFile',
          prisma,
        ),
      inject: [PrismaService],
    },
  ],
  exports: [VectorFileService],
})
export class VectorFileModule {}
