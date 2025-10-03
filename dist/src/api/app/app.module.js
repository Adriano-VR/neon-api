"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppsModule = void 0;
const common_1 = require("@nestjs/common");
const generic_repositorie_methods_1 = require("../../repositories/generic-repositorie-methods");
const generic_prisma_repository_1 = require("../../repositories/prisma/generic-prisma-repository");
const prisma_module_1 = require("../../prisma/prisma.module");
const prisma_service_1 = require("../../prisma/prisma.service");
const query_parser_module_1 = require("../../query-parser/query-parser.module");
const app_controller_1 = require("./app.controller");
const app_service_1 = require("./app.service");
const waha_credential_module_1 = require("./whatsapp-web/waha/waha-credential.module");
const contact_module_1 = require("../contact/contact.module");
const dialog_module_1 = require("../dialog/dialog.module");
const thread_module_1 = require("../thread/thread.module");
const wuzapi_module_1 = require("./whatsapp-web/wuzapi/wuzapi.module");
let AppsModule = class AppsModule {
};
exports.AppsModule = AppsModule;
exports.AppsModule = AppsModule = __decorate([
    (0, common_1.Module)({
        imports: [prisma_module_1.PrismaModule, query_parser_module_1.QueryParserModule, waha_credential_module_1.WahaIntegrationModule, wuzapi_module_1.WuzapiModule, thread_module_1.ThreadModule, contact_module_1.ContactModule, dialog_module_1.DialogModule],
        controllers: [app_controller_1.AppsController],
        providers: [
            app_service_1.AppsService,
            {
                provide: (generic_repositorie_methods_1.GenericRepositoryMethod),
                useFactory: (prisma) => new generic_prisma_repository_1.GenericPrismaRepository('App', prisma),
                inject: [prisma_service_1.PrismaService],
            },
        ],
        exports: [app_service_1.AppsService],
    })
], AppsModule);
//# sourceMappingURL=app.module.js.map