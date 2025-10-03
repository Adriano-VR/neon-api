import { Module } from '@nestjs/common';
import { RawContact } from 'prisma/types';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { GenericPrismaRepository } from 'src/repositories/prisma/generic-prisma-repository';
import { PrismaModule } from '../../prisma/prisma.module';
import { PrismaService } from '../../prisma/prisma.service';
import { QueryParserModule } from '../../query-parser/query-parser.module';
import { RawContactController } from './raw-contact.controller';
import { RawContactService } from './raw-contact.service';

@Module({
  imports: [PrismaModule, QueryParserModule],
  controllers: [RawContactController],
  providers: [
    RawContactService,
    {
      provide: GenericRepositoryMethod<RawContact>,
      useFactory: (prisma: PrismaService) =>
        new GenericPrismaRepository<RawContact, 'RawContact'>(
          'RawContact',
          prisma,
        ),
      inject: [PrismaService],
    },
  ],
  exports: [RawContactService],
})
export class RawContactModule {}
