import { Module } from '@nestjs/common';
import { Storage } from 'prisma/types';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { GenericPrismaRepository } from 'src/repositories/prisma/generic-prisma-repository';
import { PrismaModule } from '../../prisma/prisma.module';
import { PrismaService } from '../../prisma/prisma.service';
import { QueryParserModule } from '../../query-parser/query-parser.module';
import { VectorFileModule } from '../vector-file/vector-file.module';
import { FileModule } from '../file/file.module';
import { StorageController } from './storage.controller';
import { StorageService } from './storage.service';
import { UploadService } from '../../common/services/upload.service';

@Module({
  imports: [PrismaModule, QueryParserModule, VectorFileModule, FileModule],
  controllers: [StorageController],
  providers: [
    StorageService,
    UploadService,
    {
      provide: GenericRepositoryMethod<Storage>,
      useFactory: (prisma: PrismaService) =>
        new GenericPrismaRepository<Storage, 'Storage'>('Storage', prisma),
      inject: [PrismaService],
    },
  ],
  exports: [StorageService],
})
export class StorageModule {}
