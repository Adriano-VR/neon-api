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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.PublicSquadController = void 0;
const common_1 = require("@nestjs/common");
const squad_service_1 = require("./squad.service");
let PublicSquadController = class PublicSquadController {
    constructor(squadService) {
        this.squadService = squadService;
    }
    findPublic(query) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('🔍 PublicSquadController - Buscando squads públicos');
                console.log('📋 PublicSquadController - Query recebida:', query);
                const result = yield this.squadService.findPublic(query);
                console.log('✅ PublicSquadController - Squads encontrados:', result.length);
                return result;
            }
            catch (error) {
                console.error('❌ PublicSquadController - Erro ao buscar squads:', error);
                throw error;
            }
        });
    }
};
exports.PublicSquadController = PublicSquadController;
__decorate([
    (0, common_1.Get)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PublicSquadController.prototype, "findPublic", null);
exports.PublicSquadController = PublicSquadController = __decorate([
    (0, common_1.Controller)('squads/public'),
    __metadata("design:paramtypes", [squad_service_1.SquadService])
], PublicSquadController);
//# sourceMappingURL=public-squad.controller.js.map