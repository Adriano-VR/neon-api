"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const core_1 = require("@nestjs/core");
const jwt_1 = require("@nestjs/jwt");
const schedule_1 = require("@nestjs/schedule");
const agent_module_1 = require("./api/agent/agent.module");
const app_module_1 = require("./api/app/app.module");
const billing_module_1 = require("./api/billing/billing.module");
const chat_module_1 = require("./api/chat/chat.module");
const contact_module_1 = require("./api/contact/contact.module");
const controllers_module_1 = require("./api/controllers/controllers.module");
const credential_module_1 = require("./api/credential/credential.module");
const dialog_module_1 = require("./api/dialog/dialog.module");
const file_module_1 = require("./api/file/file.module");
const flow_module_1 = require("./api/flow/flow.module");
const marketplace_module_1 = require("./api/marketplace/marketplace.module");
const mcp_server_module_1 = require("./api/mcp-server/mcp-server.module");
const model_module_1 = require("./api/model/model.module");
const notification_module_1 = require("./api/notification/notification.module");
const plan_limits_module_1 = require("./api/plan-limits/plan-limits.module");
const profile_module_1 = require("./api/profile/profile.module");
const project_stage_module_1 = require("./api/project-stage/project-stage.module");
const project_module_1 = require("./api/project/project.module");
const prompt_module_1 = require("./api/prompt/prompt.module");
const provider_module_1 = require("./api/provider/provider.module");
const raw_contact_module_1 = require("./api/raw-contact/raw-contact.module");
const squad_module_1 = require("./api/squad/squad.module");
const storage_module_1 = require("./api/storage/storage.module");
const tag_module_1 = require("./api/tag/tag.module");
const task_module_1 = require("./api/task/task.module");
const thread_module_1 = require("./api/thread/thread.module");
const thread_member_module_1 = require("./api/thread_member/thread-member.module");
const token_usage_module_1 = require("./api/token-usage/token-usage.module");
const tool_module_1 = require("./api/tool/tool.module");
const upload_module_1 = require("./api/upload/upload.module");
const vector_file_module_1 = require("./api/vector-file/vector-file.module");
const webhook_controller_1 = require("./api/webhook/webhook.controller");
const webhook_module_1 = require("./api/webhook/webhook.module");
const widget_module_1 = require("./api/widget/widget.module");
const workspace_invite_module_1 = require("./api/workspace-invite/workspace-invite.module");
const workspace_member_module_1 = require("./api/workspace-member/workspace-member.module");
const workspaces_module_1 = require("./api/workspace/workspaces.module");
const app_controller_1 = require("./app.controller");
const app_service_1 = require("./app.service");
const auth_module_1 = require("./auth/auth.module");
const health_controller_1 = require("./common/controllers/health.controller");
const global_exception_filter_1 = require("./common/filters/global-exception.filter");
const whatsapp_error_interceptor_1 = require("./common/interceptors/whatsapp-error.interceptor");
const whatsapp_health_service_1 = require("./common/services/whatsapp-health.service");
const prisma_module_1 = require("./prisma/prisma.module");
const agent_volt_service_1 = require("./services/agent-volt.service");
const agno_service_1 = require("./services/agno.service");
const email_service_1 = require("./services/email.service");
const websocket_module_1 = require("./websocket/websocket.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
            }),
            schedule_1.ScheduleModule.forRoot(),
            jwt_1.JwtModule.registerAsync({
                imports: [config_1.ConfigModule],
                useFactory: (configService) => __awaiter(void 0, void 0, void 0, function* () {
                    return ({
                        secret: configService.get('JWT_SECRET') || 'fallback-secret',
                        signOptions: {
                            expiresIn: configService.get('JWT_EXPIRES_IN') || '7d',
                        },
                    });
                }),
                inject: [config_1.ConfigService],
                global: true,
            }),
            prisma_module_1.PrismaModule,
            auth_module_1.AuthModule,
            agent_module_1.AgentModule,
            tool_module_1.ToolModule,
            mcp_server_module_1.McpServerModule,
            prompt_module_1.PromptModule,
            app_module_1.AppsModule,
            contact_module_1.ContactModule,
            project_stage_module_1.ProjectStageModule,
            tag_module_1.TagModule,
            task_module_1.TaskModule,
            dialog_module_1.DialogModule,
            flow_module_1.FlowModule,
            credential_module_1.CredentialModule,
            model_module_1.ModelModule,
            provider_module_1.ProviderModule,
            thread_module_1.ThreadModule,
            thread_member_module_1.ThreadMemberModule,
            squad_module_1.SquadModule,
            chat_module_1.ChatModule,
            webhook_module_1.WebhookModule,
            widget_module_1.WidgetModule,
            workspaces_module_1.WorkspacesModule,
            workspace_member_module_1.WorkspaceMemberModule,
            workspace_invite_module_1.WorkspaceInviteModule,
            billing_module_1.BillingModule,
            marketplace_module_1.MarketplaceModule,
            token_usage_module_1.TokenUsageModule,
            storage_module_1.StorageModule,
            file_module_1.FileModule,
            vector_file_module_1.VectorFileModule,
            upload_module_1.UploadModule,
            project_module_1.ProjectModule,
            notification_module_1.NotificationModule,
            plan_limits_module_1.PlanLimitsModule,
            profile_module_1.ProfileModule,
            controllers_module_1.ControllersModule,
            raw_contact_module_1.RawContactModule,
            websocket_module_1.WebSocketModule,
        ],
        controllers: [
            app_controller_1.AppController,
            webhook_controller_1.WebhookController,
            health_controller_1.HealthController,
        ],
        providers: [
            app_service_1.AppService,
            email_service_1.EmailService,
            whatsapp_health_service_1.WhatsAppHealthService,
            agent_volt_service_1.AgentVoltService,
            agno_service_1.AgnoService,
            {
                provide: core_1.APP_FILTER,
                useClass: global_exception_filter_1.GlobalExceptionFilter,
            },
            {
                provide: core_1.APP_INTERCEPTOR,
                useClass: whatsapp_error_interceptor_1.WhatsAppErrorInterceptor,
            },
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map