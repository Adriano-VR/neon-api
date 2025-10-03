import { Module } from '@nestjs/common';
import { File } from 'prisma/types';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { GenericPrismaRepository } from 'src/repositories/prisma/generic-prisma-repository';
import { PrismaModule } from 'src/prisma/prisma.module';
import { PrismaService } from 'src/prisma/prisma.service';
import { QueryParserModule } from 'src/query-parser/query-parser.module';
import { FileController } from './file.controller';
import { FileService } from './file.service';

@Module({
  imports: [PrismaModule, QueryParserModule],
  controllers: [FileController],
  providers: [
    FileService,
    {
      provide: GenericRepositoryMethod<File>,
      useFactory: (prisma: PrismaService) =>
        new GenericPrismaRepository<File, 'File'>('File', prisma),
      inject: [PrismaService],
    },
  ],
  exports: [FileService],
})
export class FileModule {}
