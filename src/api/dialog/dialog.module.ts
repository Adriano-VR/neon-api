import { Module } from '@nestjs/common';
import { Dialog } from '@prisma/client';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { GenericPrismaRepository } from 'src/repositories/prisma/generic-prisma-repository';
import { PrismaModule } from '../../prisma/prisma.module';
import { PrismaService } from '../../prisma/prisma.service';
import { QueryParserModule } from '../../query-parser/query-parser.module';
import { DialogController } from './dialog.controller';
import { DialogService } from './dialog.service';

@Module({
  imports: [PrismaModule, QueryParserModule],
  controllers: [DialogController],
  providers: [
    DialogService,
    {
      provide: GenericRepositoryMethod<Dialog>,
      useFactory: (prisma: PrismaService) =>
        new GenericPrismaRepository<Dialog, 'Dialog'>('Dialog', prisma),
      inject: [PrismaService],
    },
  ],
  exports: [DialogService],
})
export class DialogModule {}
