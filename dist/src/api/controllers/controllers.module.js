"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ControllersModule = void 0;
const common_1 = require("@nestjs/common");
const prisma_module_1 = require("../../prisma/prisma.module");
const prisma_service_1 = require("../../prisma/prisma.service");
const query_parser_module_1 = require("../../query-parser/query-parser.module");
const generic_repositorie_methods_1 = require("../../repositories/generic-repositorie-methods");
const generic_prisma_repository_1 = require("../../repositories/prisma/generic-prisma-repository");
const crypto_1 = require("../../utils/crypto");
const contact_module_1 = require("../contact/contact.module");
const dialog_module_1 = require("../dialog/dialog.module");
const thread_module_1 = require("../thread/thread.module");
const thread_member_module_1 = require("../thread_member/thread-member.module");
let ControllersModule = class ControllersModule {
};
exports.ControllersModule = ControllersModule;
exports.ControllersModule = ControllersModule = __decorate([
    (0, common_1.Module)({
        imports: [
            prisma_module_1.PrismaModule,
            query_parser_module_1.QueryParserModule,
            contact_module_1.ContactModule,
            dialog_module_1.DialogModule,
            thread_module_1.ThreadModule,
            thread_member_module_1.ThreadMemberModule,
        ],
        controllers: [],
        providers: [
            {
                provide: (generic_repositorie_methods_1.GenericRepositoryMethod),
                useFactory: (prisma) => new generic_prisma_repository_1.GenericPrismaRepository('Credential', prisma),
                inject: [prisma_service_1.PrismaService],
            },
            crypto_1.CryptoService,
        ],
        exports: [],
    })
], ControllersModule);
//# sourceMappingURL=controllers.module.js.map