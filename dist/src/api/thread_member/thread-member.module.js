"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ThreadMemberModule = void 0;
const common_1 = require("@nestjs/common");
const generic_repositorie_methods_1 = require("../../repositories/generic-repositorie-methods");
const generic_prisma_repository_1 = require("../../repositories/prisma/generic-prisma-repository");
const prisma_module_1 = require("../../prisma/prisma.module");
const prisma_service_1 = require("../../prisma/prisma.service");
const query_parser_module_1 = require("../../query-parser/query-parser.module");
const thread_member_controller_1 = require("./thread-member.controller");
const thread_member_service_1 = require("./thread-member.service");
let ThreadMemberModule = class ThreadMemberModule {
};
exports.ThreadMemberModule = ThreadMemberModule;
exports.ThreadMemberModule = ThreadMemberModule = __decorate([
    (0, common_1.Module)({
        imports: [prisma_module_1.PrismaModule, query_parser_module_1.QueryParserModule],
        controllers: [thread_member_controller_1.ThreadMemberController],
        providers: [
            thread_member_service_1.ThreadMemberService,
            {
                provide: (generic_repositorie_methods_1.GenericRepositoryMethod),
                useFactory: (prisma) => new generic_prisma_repository_1.GenericPrismaRepository('ThreadMember', prisma),
                inject: [prisma_service_1.PrismaService],
            },
        ],
        exports: [thread_member_service_1.ThreadMemberService],
    })
], ThreadMemberModule);
//# sourceMappingURL=thread-member.module.js.map