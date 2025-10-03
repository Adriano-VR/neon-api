"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatModule = void 0;
const common_1 = require("@nestjs/common");
const prisma_module_1 = require("../../prisma/prisma.module");
const auth_module_1 = require("../../auth/auth.module");
const agent_volt_service_1 = require("../../services/agent-volt.service");
const agno_service_1 = require("../../services/agno.service");
const token_usage_service_1 = require("../../services/token-usage.service");
const agent_module_1 = require("../agent/agent.module");
const credential_module_1 = require("../credential/credential.module");
const dialog_module_1 = require("../dialog/dialog.module");
const thread_module_1 = require("../thread/thread.module");
const chat_streaming_controller_1 = require("./chat-streaming.controller");
const chat_streaming_service_1 = require("./chat-streaming.service");
const chat_controller_1 = require("./chat.controller");
const chat_service_1 = require("./chat.service");
let ChatModule = class ChatModule {
};
exports.ChatModule = ChatModule;
exports.ChatModule = ChatModule = __decorate([
    (0, common_1.Module)({
        imports: [prisma_module_1.PrismaModule, credential_module_1.CredentialModule, auth_module_1.AuthModule, agent_module_1.AgentModule, thread_module_1.ThreadModule, dialog_module_1.DialogModule],
        controllers: [chat_controller_1.ChatController, chat_streaming_controller_1.ChatStreamingController],
        providers: [chat_service_1.ChatService, token_usage_service_1.TokenUsageService, agent_volt_service_1.AgentVoltService, agno_service_1.AgnoService, chat_streaming_service_1.ChatStreamingService],
        exports: [chat_service_1.ChatService, chat_streaming_service_1.ChatStreamingService],
    })
], ChatModule);
//# sourceMappingURL=chat.module.js.map