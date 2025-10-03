"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WebhookModule = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const generic_repositorie_methods_1 = require("../../repositories/generic-repositorie-methods");
const prisma_module_1 = require("../../prisma/prisma.module");
const query_parser_module_1 = require("../../query-parser/query-parser.module");
const webhook_controller_1 = require("./webhook.controller");
const webhook_service_1 = require("./webhook.service");
const generic_prisma_repository_1 = require("../../repositories/prisma/generic-prisma-repository");
let WebhookModule = class WebhookModule {
};
exports.WebhookModule = WebhookModule;
exports.WebhookModule = WebhookModule = __decorate([
    (0, common_1.Module)({
        imports: [prisma_module_1.PrismaModule, query_parser_module_1.QueryParserModule],
        controllers: [webhook_controller_1.WebhookController],
        providers: [
            webhook_service_1.WebhookService,
            {
                provide: (generic_repositorie_methods_1.GenericRepositoryMethod),
                useFactory: (prisma) => new generic_prisma_repository_1.GenericPrismaRepository('Agent', prisma, {
                    model: {
                        include: {
                            provider: {
                                select: {
                                    slug: true,
                                    settings: true,
                                },
                            },
                        },
                    },
                }),
                inject: [prisma_service_1.PrismaService],
            },
        ],
        exports: [webhook_service_1.WebhookService],
    })
], WebhookModule);
//# sourceMappingURL=webhook.module.js.map