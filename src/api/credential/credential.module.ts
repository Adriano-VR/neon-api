import { Module, forwardRef } from '@nestjs/common';
import { Credential, Prisma } from '@prisma/client';

import { PrismaModule } from '../../prisma/prisma.module';
import { PrismaService } from '../../prisma/prisma.service';
import { QueryParserModule } from '../../query-parser/query-parser.module';
import { GenericRepositoryMethod } from '../../repositories/generic-repositorie-methods';
import { GenericPrismaRepository } from '../../repositories/prisma/generic-prisma-repository';
import { CryptoService } from '../../utils/crypto';
import { WuzapiModule } from '../app/whatsapp-web/wuzapi/wuzapi.module';
import { ContactModule } from '../contact/contact.module';
import { DialogModule } from '../dialog/dialog.module';
import { ThreadModule } from '../thread/thread.module';
import { ThreadMemberModule } from '../thread_member/thread-member.module';
import { CredentialController } from './credential.controller';

import { CredentialService } from './credential.service';
import { AgnoAgentService } from './whatsapp/agno-agent.service';

@Module({
  imports: [
    PrismaModule,
    QueryParserModule,
    ContactModule,
    DialogModule,
    ThreadModule,
    ThreadMemberModule,
    forwardRef(() => WuzapiModule),
  ],
  controllers: [CredentialController],
  providers: [
    CredentialService,
    {
      provide: GenericRepositoryMethod<Credential>,
      useFactory: (prisma: PrismaService) =>
        new GenericPrismaRepository<Credential, 'Credential'>(
          'Credential' as Prisma.ModelName,
          prisma,
          {
            workspace: true,
            agent: {
              include: {
                model: {
                  include: {
                    provider: true,
                  },
                },
                workspace: {
                  include: {
                    members: true
                  },
                },
                vectorStore: {
                  include: {
                    files: true,
                  },
                },
                credentials: {
                  include: {
                    mcpServer: true,
                  },
                },
                tools: true,
              },
            },
          }
        ),
      inject: [PrismaService],
    },

    AgnoAgentService,
    CryptoService,
  ],
  exports: [CredentialService, AgnoAgentService],
})
export class CredentialModule { }
