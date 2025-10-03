import { Module } from '@nestjs/common';
import { PrismaModule } from 'src/prisma/prisma.module';
import { AuthModule } from '../../auth/auth.module';
import { AgentVoltService } from '../../services/agent-volt.service';
import { AgnoService } from '../../services/agno.service';
import { TokenUsageService } from '../../services/token-usage.service';
import { AgentModule } from '../agent/agent.module';
import { CredentialModule } from '../credential/credential.module';
import { DialogModule } from '../dialog/dialog.module';
import { ThreadModule } from '../thread/thread.module';
import { ChatStreamingController } from './chat-streaming.controller';
import { ChatStreamingService } from './chat-streaming.service';
import { ChatController } from './chat.controller';
import { ChatService } from './chat.service';

@Module({
  imports: [PrismaModule, CredentialModule, AuthModule, AgentModule, ThreadModule, DialogModule],
  controllers: [ChatController, ChatStreamingController],
  providers: [ChatService, TokenUsageService, AgentVoltService, AgnoService, ChatStreamingService],
  exports: [ChatService, ChatStreamingService],
})
export class ChatModule { }
