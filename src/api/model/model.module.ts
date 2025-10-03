import { Module } from '@nestjs/common';
import { Model } from '@prisma/client';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { GenericPrismaRepository } from 'src/repositories/prisma/generic-prisma-repository';
import { PrismaModule } from '../../prisma/prisma.module';
import { PrismaService } from '../../prisma/prisma.service';
import { QueryParserModule } from '../../query-parser/query-parser.module';
import { ModelController } from './model.controller';
import { ModelService } from './model.service';

@Module({
  imports: [PrismaModule, QueryParserModule],
  controllers: [ModelController],
  providers: [
    ModelService,
    {
      provide: GenericRepositoryMethod<Model>,
      useFactory: (prisma: PrismaService) =>
        new GenericPrismaRepository<Model, 'Model'>('Model', prisma),
      inject: [PrismaService],
    },
  ],
  exports: [ModelService],
})
export class ModelModule {}
