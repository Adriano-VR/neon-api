"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthModule = void 0;
const common_1 = require("@nestjs/common");
const passport_1 = require("@nestjs/passport");
const prisma_module_1 = require("../prisma/prisma.module");
const prisma_service_1 = require("../prisma/prisma.service");
const generic_prisma_repository_1 = require("../repositories/prisma/generic-prisma-repository");
const supabase_module_1 = require("../supabase/supabase.module");
const billing_module_1 = require("../api/billing/billing.module");
const auth_controller_1 = require("./auth.controller");
const auth_service_1 = require("./auth.service");
const neon_auth_service_1 = require("./neon-auth.service");
const jwt_strategy_1 = require("./strategies/jwt.strategy");
const jwt_auth_guard_1 = require("./jwt.auth.guard");
let AuthModule = class AuthModule {
};
exports.AuthModule = AuthModule;
exports.AuthModule = AuthModule = __decorate([
    (0, common_1.Module)({
        imports: [passport_1.PassportModule, prisma_module_1.PrismaModule, supabase_module_1.SupabaseModule, billing_module_1.BillingModule],
        controllers: [auth_controller_1.AuthController],
        providers: [
            auth_service_1.AuthService,
            neon_auth_service_1.NeonAuthService,
            jwt_strategy_1.JwtStrategy,
            jwt_auth_guard_1.JwtAuthGuard,
            {
                provide: (generic_prisma_repository_1.GenericPrismaRepository),
                useFactory: (prisma) => new generic_prisma_repository_1.GenericPrismaRepository('Profile', prisma),
                inject: [prisma_service_1.PrismaService],
            },
        ],
        exports: [auth_service_1.AuthService, jwt_auth_guard_1.JwtAuthGuard],
    })
], AuthModule);
//# sourceMappingURL=auth.module.js.map