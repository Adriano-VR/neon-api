"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WahaIntegrationModule = void 0;
const common_1 = require("@nestjs/common");
const prisma_module_1 = require("../../../../prisma/prisma.module");
const waha_credential_controller_1 = require("./waha-credential.controller");
const waha_credential_service_1 = require("./waha-credential.service");
const waha_message_controller_1 = require("./waha-message.controller");
const waha_message_service_1 = require("./waha-message.service");
const waha_profile_controller_1 = require("./waha-profile.controller");
const waha_profile_service_1 = require("./waha-profile.service");
const waha_qr_controller_1 = require("./waha-qr.controller");
const waha_qr_service_1 = require("./waha-qr.service");
const waha_session_controller_1 = require("./waha-session.controller");
const waha_session_service_1 = require("./waha-session.service");
let WahaIntegrationModule = class WahaIntegrationModule {
};
exports.WahaIntegrationModule = WahaIntegrationModule;
exports.WahaIntegrationModule = WahaIntegrationModule = __decorate([
    (0, common_1.Module)({
        imports: [prisma_module_1.PrismaModule],
        controllers: [
            waha_credential_controller_1.WahaIntegrationController,
            waha_session_controller_1.WahaSessionController,
            waha_message_controller_1.WahaMessageController,
            waha_profile_controller_1.WahaProfileController,
            waha_qr_controller_1.WahaQrController,
        ],
        providers: [
            waha_credential_service_1.WahaIntegrationService,
            waha_qr_service_1.WahaQrService,
            waha_session_service_1.WahaSessionService,
            waha_message_service_1.WahaMessageService,
            waha_profile_service_1.WahaProfileService,
        ],
        exports: [
            waha_credential_service_1.WahaIntegrationService,
            waha_qr_service_1.WahaQrService,
            waha_session_service_1.WahaSessionService,
            waha_message_service_1.WahaMessageService,
            waha_profile_service_1.WahaProfileService,
        ],
    })
], WahaIntegrationModule);
//# sourceMappingURL=waha-credential.module.js.map