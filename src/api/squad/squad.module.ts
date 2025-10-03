import { Module } from '@nestjs/common';
import { SquadService } from './squad.service';
import { SquadController } from './squad.controller';
import { PublicSquadController } from './public-squad.controller';
import { PrismaModule } from '../../prisma/prisma.module';
import { QueryParserService } from '../../query-parser/query-parser.service';
import { AuthModule } from '../../auth/auth.module';
import { PlanLimitsService } from '../../common/services/plan-limits.service';

@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [SquadController, PublicSquadController],
  providers: [SquadService, QueryParserService, PlanLimitsService],
  exports: [SquadService],
})
export class SquadModule {}
