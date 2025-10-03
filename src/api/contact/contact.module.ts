import { Module } from '@nestjs/common';
import { Contact } from 'prisma/types';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { GenericPrismaRepository } from 'src/repositories/prisma/generic-prisma-repository';
import { PrismaModule } from '../../prisma/prisma.module';
import { PrismaService } from '../../prisma/prisma.service';
import { QueryParserModule } from '../../query-parser/query-parser.module';
import { ContactController } from './contact.controller';
import { ContactService } from './contact.service';

@Module({
  imports: [PrismaModule, QueryParserModule],
  controllers: [ContactController],
  providers: [
    ContactService,
    PrismaService,
    {
      provide: GenericRepositoryMethod<Contact>,
      useFactory: (prisma: PrismaService) =>
        new GenericPrismaRepository<Contact, 'Contact'>('Contact', prisma),
      inject: [PrismaService],
    },
  ],
  exports: [ContactService],
})
export class ContactModule {}
