import { Module } from '@nestjs/common';
import { WorkspaceInviteController } from './workspace-invite.controller';
import { WorkspaceInviteService } from './workspace-invite.service';
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [WorkspaceInviteController],
  providers: [WorkspaceInviteService],
  exports: [WorkspaceInviteService],
})
export class WorkspaceInviteModule {}
