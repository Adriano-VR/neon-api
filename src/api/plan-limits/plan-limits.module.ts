import { Module } from '@nestjs/common';
import { PlanLimitsController } from './plan-limits.controller';
import { PlanLimitsService } from '../../common/services/plan-limits.service';
import { PlanLimitsGuard } from '../../common/guards/plan-limits.guard';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [PlanLimitsController],
  providers: [PlanLimitsService, PlanLimitsGuard],
  exports: [PlanLimitsService, PlanLimitsGuard],
})
export class PlanLimitsModule {}
