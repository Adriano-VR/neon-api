import { Module } from '@nestjs/common';
import { Flow } from 'prisma/types';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { GenericPrismaRepository } from 'src/repositories/prisma/generic-prisma-repository';
import { PrismaModule } from '../../prisma/prisma.module';
import { PrismaService } from '../../prisma/prisma.service';
import { QueryParserModule } from '../../query-parser/query-parser.module';
import { FlowController } from './flow.controller';
import { FlowService } from './flow.service';
import { FlowExecutionTracker } from './flow-execution-tracker.service';
import { FlowAnalytics } from './flow-analytics.service';
import { FlowAnalyticsController } from './flow-analytics.controller';
import { FlowExecutionController } from './flow-execution.controller';

@Module({
  imports: [PrismaModule, QueryParserModule],
  controllers: [
    FlowController,
    FlowAnalyticsController,
    FlowExecutionController,
  ],
  providers: [
    FlowService,
    FlowExecutionTracker,
    FlowAnalytics,
    {
      provide: GenericRepositoryMethod<Flow>,
      useFactory: (prisma: PrismaService) =>
        new GenericPrismaRepository<Flow, 'Flow'>('Flow', prisma, {
          workspace: true,
        }),
      inject: [PrismaService],
    },
  ],
  exports: [FlowService, FlowExecutionTracker, FlowAnalytics],
})
export class FlowModule {}
