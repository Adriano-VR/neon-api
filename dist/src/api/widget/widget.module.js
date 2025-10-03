"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WidgetModule = void 0;
const common_1 = require("@nestjs/common");
const widget_controller_1 = require("./widget.controller");
const widget_chat_controller_1 = require("./widget-chat.controller");
const widget_stats_controller_1 = require("./widget-stats.controller");
const widget_contact_service_1 = require("./widget-contact.service");
const widget_chat_service_1 = require("./widget-chat.service");
const prisma_module_1 = require("../../prisma/prisma.module");
const chat_module_1 = require("../chat/chat.module");
let WidgetModule = class WidgetModule {
};
exports.WidgetModule = WidgetModule;
exports.WidgetModule = WidgetModule = __decorate([
    (0, common_1.Module)({
        imports: [prisma_module_1.PrismaModule, chat_module_1.ChatModule],
        controllers: [widget_controller_1.WidgetController, widget_chat_controller_1.WidgetChatController, widget_stats_controller_1.WidgetStatsController],
        providers: [widget_contact_service_1.WidgetContactService, widget_chat_service_1.WidgetChatService],
        exports: [widget_contact_service_1.WidgetContactService, widget_chat_service_1.WidgetChatService],
    })
], WidgetModule);
//# sourceMappingURL=widget.module.js.map