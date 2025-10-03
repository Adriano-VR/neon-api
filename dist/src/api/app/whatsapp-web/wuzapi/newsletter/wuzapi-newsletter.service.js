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
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var WuzapiNewsletterService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.WuzapiNewsletterService = void 0;
const common_1 = require("@nestjs/common");
const wuzapi_api_service_1 = require("../services/wuzapi-api.service");
let WuzapiNewsletterService = WuzapiNewsletterService_1 = class WuzapiNewsletterService {
    constructor(wuzapiApiService) {
        this.wuzapiApiService = wuzapiApiService;
        this.logger = new common_1.Logger(WuzapiNewsletterService_1.name);
    }
    listNewsletters(userToken) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b;
            this.logger.log('Listando newsletters inscritos');
            this.wuzapiApiService.setAuthToken(userToken);
            try {
                const response = yield this.wuzapiApiService.get('/newsletter/list');
                this.logger.log(`Listados ${((_b = (_a = response.data) === null || _a === void 0 ? void 0 : _a.Newsletter) === null || _b === void 0 ? void 0 : _b.length) || 0} newsletters`);
                return response;
            }
            finally {
                this.wuzapiApiService.clearAuthToken();
            }
        });
    }
};
exports.WuzapiNewsletterService = WuzapiNewsletterService;
exports.WuzapiNewsletterService = WuzapiNewsletterService = WuzapiNewsletterService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [wuzapi_api_service_1.WuzapiApiService])
], WuzapiNewsletterService);
//# sourceMappingURL=wuzapi-newsletter.service.js.map