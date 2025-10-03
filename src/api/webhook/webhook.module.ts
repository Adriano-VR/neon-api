import { Module } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { PrismaModule } from '../../prisma/prisma.module';
import { QueryParserModule } from '../../query-parser/query-parser.module';
import { WebhookController } from './webhook.controller';
import { WebhookService } from './webhook.service';

import { Agent } from 'prisma/types';
import { GenericPrismaRepository } from 'src/repositories/prisma/generic-prisma-repository';

@Module({
  imports: [PrismaModule, QueryParserModule],
  controllers: [WebhookController],
  providers: [
    WebhookService,
    {
      provide: GenericRepositoryMethod<Agent>,
      useFactory: (prisma: PrismaService) =>
        new GenericPrismaRepository<Agent, 'Agent'>('Agent', prisma, {
          model: {
            include: {
              provider: {
                select: {
                  slug: true,
                  settings: true,
                },
              },
            },
          },
        }),
      inject: [PrismaService],
    },
  ],
  exports: [WebhookService],
})
export class WebhookModule {}
