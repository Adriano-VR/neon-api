import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { ScheduleModule } from '@nestjs/schedule';
import { AgentModule } from './api/agent/agent.module';
import { AppsModule } from './api/app/app.module';
import { BillingModule } from './api/billing/billing.module';
import { ChatModule } from './api/chat/chat.module';
import { ContactModule } from './api/contact/contact.module';
import { ControllersModule } from './api/controllers/controllers.module';
import { CredentialModule } from './api/credential/credential.module';
import { DialogModule } from './api/dialog/dialog.module';
import { FileModule } from './api/file/file.module';
import { FlowModule } from './api/flow/flow.module';
import { MarketplaceModule } from './api/marketplace/marketplace.module';
import { McpServerModule } from './api/mcp-server/mcp-server.module';
import { ModelModule } from './api/model/model.module';
import { NotificationModule } from './api/notification/notification.module';
import { PlanLimitsModule } from './api/plan-limits/plan-limits.module';
import { ProfileModule } from './api/profile/profile.module';
import { ProjectStageModule } from './api/project-stage/project-stage.module';
import { ProjectModule } from './api/project/project.module';
import { PromptModule } from './api/prompt/prompt.module';
import { ProviderModule } from './api/provider/provider.module';
import { RawContactModule } from './api/raw-contact/raw-contact.module';
import { SquadModule } from './api/squad/squad.module';
import { StorageModule } from './api/storage/storage.module';
import { TagModule } from './api/tag/tag.module';
import { TaskModule } from './api/task/task.module';
import { ThreadModule } from './api/thread/thread.module';
import { ThreadMemberModule } from './api/thread_member/thread-member.module';
import { TokenUsageModule } from './api/token-usage/token-usage.module';
import { ToolModule } from './api/tool/tool.module';
import { UploadModule } from './api/upload/upload.module';
import { VectorFileModule } from './api/vector-file/vector-file.module';
import { WebhookController } from './api/webhook/webhook.controller';
import { WebhookModule } from './api/webhook/webhook.module';
import { WidgetModule } from './api/widget/widget.module';
import { WorkspaceInviteModule } from './api/workspace-invite/workspace-invite.module';
import { WorkspaceMemberModule } from './api/workspace-member/workspace-member.module';
import { WorkspacesModule } from './api/workspace/workspaces.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { HealthController } from './common/controllers/health.controller';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter';
import { WhatsAppErrorInterceptor } from './common/interceptors/whatsapp-error.interceptor';
import { WhatsAppHealthService } from './common/services/whatsapp-health.service';
import { PrismaModule } from './prisma/prisma.module';
import { AgentVoltService } from './services/agent-volt.service';
import { AgnoService } from './services/agno.service';
import { EmailService } from './services/email.service';
import { WebSocketModule } from './websocket/websocket.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ScheduleModule.forRoot(),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET') || 'fallback-secret',
        signOptions: {
          expiresIn: configService.get<string>('JWT_EXPIRES_IN') || '7d',
        },
      }),
      inject: [ConfigService],
      global: true,
    }),
    PrismaModule,
    AuthModule,
    AgentModule,
    ToolModule,
    McpServerModule,
    PromptModule,
    AppsModule,
    ContactModule,
    ProjectStageModule,
    TagModule,
    TaskModule,
    DialogModule,
    FlowModule,
    CredentialModule,
    ModelModule,
    ProviderModule,
    ThreadModule,
    ThreadMemberModule,
    SquadModule,
    ChatModule,
    // WorkflowModule, // Módulo não existe
    WebhookModule,
    WidgetModule,
    WorkspacesModule,
    WorkspaceMemberModule,
    WorkspaceInviteModule,
    BillingModule,
    MarketplaceModule,
    TokenUsageModule,
    StorageModule,
    FileModule,
    VectorFileModule,
    UploadModule,
    ProjectModule,
    NotificationModule,
    PlanLimitsModule,
    ProfileModule,
    ControllersModule,
    RawContactModule,
    WebSocketModule,
  ],
  controllers: [
    AppController,
    /* WhatsappController, */ WebhookController,
    HealthController,
  ],
  providers: [
    AppService,
    EmailService /* WhatsappService, */,
    WhatsAppHealthService,
    AgentVoltService,
    AgnoService,
    {
      provide: APP_FILTER,
      useClass: GlobalExceptionFilter,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: WhatsAppErrorInterceptor,
    },
  ],
})
export class AppModule { }
