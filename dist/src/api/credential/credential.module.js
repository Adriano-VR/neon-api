"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CredentialModule = void 0;
const common_1 = require("@nestjs/common");
const prisma_module_1 = require("../../prisma/prisma.module");
const prisma_service_1 = require("../../prisma/prisma.service");
const query_parser_module_1 = require("../../query-parser/query-parser.module");
const generic_repositorie_methods_1 = require("../../repositories/generic-repositorie-methods");
const generic_prisma_repository_1 = require("../../repositories/prisma/generic-prisma-repository");
const crypto_1 = require("../../utils/crypto");
const wuzapi_module_1 = require("../app/whatsapp-web/wuzapi/wuzapi.module");
const contact_module_1 = require("../contact/contact.module");
const dialog_module_1 = require("../dialog/dialog.module");
const thread_module_1 = require("../thread/thread.module");
const thread_member_module_1 = require("../thread_member/thread-member.module");
const credential_controller_1 = require("./credential.controller");
const credential_service_1 = require("./credential.service");
const agno_agent_service_1 = require("./whatsapp/agno-agent.service");
let CredentialModule = class CredentialModule {
};
exports.CredentialModule = CredentialModule;
exports.CredentialModule = CredentialModule = __decorate([
    (0, common_1.Module)({
        imports: [
            prisma_module_1.PrismaModule,
            query_parser_module_1.QueryParserModule,
            contact_module_1.ContactModule,
            dialog_module_1.DialogModule,
            thread_module_1.ThreadModule,
            thread_member_module_1.ThreadMemberModule,
            (0, common_1.forwardRef)(() => wuzapi_module_1.WuzapiModule),
        ],
        controllers: [credential_controller_1.CredentialController],
        providers: [
            credential_service_1.CredentialService,
            {
                provide: (generic_repositorie_methods_1.GenericRepositoryMethod),
                useFactory: (prisma) => new generic_prisma_repository_1.GenericPrismaRepository('Credential', prisma, {
                    workspace: true,
                    agent: {
                        include: {
                            model: {
                                include: {
                                    provider: true,
                                },
                            },
                            workspace: {
                                include: {
                                    members: true
                                },
                            },
                            vectorStore: {
                                include: {
                                    files: true,
                                },
                            },
                            credentials: {
                                include: {
                                    mcpServer: true,
                                },
                            },
                            tools: true,
                        },
                    },
                }),
                inject: [prisma_service_1.PrismaService],
            },
            agno_agent_service_1.AgnoAgentService,
            crypto_1.CryptoService,
        ],
        exports: [credential_service_1.CredentialService, agno_agent_service_1.AgnoAgentService],
    })
], CredentialModule);
//# sourceMappingURL=credential.module.js.map