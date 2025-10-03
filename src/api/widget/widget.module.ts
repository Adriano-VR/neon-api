import { Module } from '@nestjs/common';
import { WidgetController } from './widget.controller';
import { WidgetChatController } from './widget-chat.controller';
import { WidgetStatsController } from './widget-stats.controller';
import { WidgetContactService } from './widget-contact.service';
import { WidgetChatService } from './widget-chat.service';
import { PrismaModule } from '../../prisma/prisma.module';
import { ChatModule } from '../chat/chat.module';

@Module({
  imports: [PrismaModule, ChatModule],
  controllers: [WidgetController, WidgetChatController, WidgetStatsController],
  providers: [WidgetContactService, WidgetChatService],
  exports: [WidgetContactService, WidgetChatService],
})
export class WidgetModule {}
