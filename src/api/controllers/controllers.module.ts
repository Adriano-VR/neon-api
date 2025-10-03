import { Module } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { Credential } from 'prisma/types';
import { PrismaModule } from '../../prisma/prisma.module';
import { PrismaService } from '../../prisma/prisma.service';
import { QueryParserModule } from '../../query-parser/query-parser.module';
import { GenericRepositoryMethod } from '../../repositories/generic-repositorie-methods';
import { GenericPrismaRepository } from '../../repositories/prisma/generic-prisma-repository';
import { CryptoService } from '../../utils/crypto';
import { ContactModule } from '../contact/contact.module';
import { DialogModule } from '../dialog/dialog.module';
import { ThreadModule } from '../thread/thread.module';
import { ThreadMemberModule } from '../thread_member/thread-member.module';

@Module({
  imports: [
    PrismaModule,
    QueryParserModule,
    ContactModule,
    DialogModule,
    ThreadModule,
    ThreadMemberModule,
  ],
  controllers: [
    /* WhatsappSessionsController */
  ],
  providers: [
    {
      provide: GenericRepositoryMethod<Credential>,
      useFactory: (prisma: PrismaService) =>
        new GenericPrismaRepository<Credential, 'Credential'>(
          'Credential' as Prisma.ModelName,
          prisma,
        ),
      inject: [PrismaService],
    },
    // WhatsappService,
    // AgnoAgentService,
    CryptoService,
  ],
  exports: [
    /* WhatsappService */
  ],
})
export class ControllersModule {}
