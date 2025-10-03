"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GenericPrismaRepository = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../../prisma/prisma.service");
const generic_repositorie_methods_1 = require("../generic-repositorie-methods");
let GenericPrismaRepository = class GenericPrismaRepository extends generic_repositorie_methods_1.PrismaGenericRepository {
    constructor(entityName, prisma, defaultInclude) {
        super();
        this.entityName = entityName;
        this.prisma = prisma;
        this.defaultInclude = defaultInclude;
    }
};
exports.GenericPrismaRepository = GenericPrismaRepository;
exports.GenericPrismaRepository = GenericPrismaRepository = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [String, prisma_service_1.PrismaService, Object])
], GenericPrismaRepository);
//# sourceMappingURL=generic-prisma-repository.js.map