import { Module } from '@nestjs/common';
import { TokenUsageController } from './token-usage.controller';
import { TokenUsageService } from '../../services/token-usage.service';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [TokenUsageController],
  providers: [TokenUsageService],
  exports: [TokenUsageService],
})
export class TokenUsageModule {}
