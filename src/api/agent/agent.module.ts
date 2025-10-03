import { Module } from '@nestjs/common';
import { Agent } from 'prisma/types';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { GenericPrismaRepository } from 'src/repositories/prisma/generic-prisma-repository';
import { PlanLimitsService } from '../../common/services/plan-limits.service';
import { PrismaModule } from '../../prisma/prisma.module';
import { PrismaService } from '../../prisma/prisma.service';
import { QueryParserModule } from '../../query-parser/query-parser.module';
import { AgentController } from './agent.controller';
import { AgentService } from './agent.service';
import { PublicAgentController } from './public-agent.controller';
import { DeployerVercelController } from './vercel/deployer-vercel.controller';
import { DeployerVercelService } from './vercel/deployer-vercel.service';

@Module({
  imports: [PrismaModule, QueryParserModule],
  controllers: [AgentController, PublicAgentController, DeployerVercelController],
  providers: [
    AgentService,
    PlanLimitsService,
    DeployerVercelService,
    {
      provide: GenericRepositoryMethod<Agent>,
      useFactory: (prisma: PrismaService) =>
        new GenericPrismaRepository<Agent, 'Agent'>('Agent', prisma, {
          model: {
            include: {
              provider: true,
            },
          },
        }),
      inject: [PrismaService],
    },
  ],
  exports: [AgentService],
})
export class AgentModule { }
