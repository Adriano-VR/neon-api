import { Module } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma.module';
import { WorkspaceMemberController } from './workspace-member.controller';
import { WorkspaceMemberService } from './workspace-member.service';
import { EmailService } from '../../services/email.service';

@Module({
  imports: [PrismaModule],
  controllers: [WorkspaceMemberController],
  providers: [WorkspaceMemberService, EmailService],
  exports: [WorkspaceMemberService],
})
export class WorkspaceMemberModule {}
