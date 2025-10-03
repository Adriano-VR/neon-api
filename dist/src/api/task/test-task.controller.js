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
exports.TestTaskController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const task_service_1 = require("./task.service");
const query_parser_service_1 = require("../../query-parser/query-parser.service");
let TestTaskController = class TestTaskController {
    constructor(taskService, queryParserService) {
        this.taskService = taskService;
        this.queryParserService = queryParserService;
    }
    testSearch(query) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('🔍 TestTaskController - Teste de busca sem autenticação');
                console.log('🔍 TestTaskController - Query recebida:', JSON.stringify(query, null, 2));
                const parsedQuery = this.queryParserService.parseQuery(query);
                console.log('🔍 TestTaskController - Query processada:', JSON.stringify(parsedQuery, null, 2));
                const testWorkspaceId = '0be79c7a-aaf6-4995-a875-25930fcaf485';
                parsedQuery.where = Object.assign(Object.assign({}, parsedQuery.where), { workspaceId: testWorkspaceId });
                console.log('🔍 TestTaskController - Query final:', JSON.stringify(parsedQuery, null, 2));
                const results = yield this.taskService.findAll(parsedQuery);
                console.log('✅ TestTaskController - Resultados encontrados:', results.length);
                console.log('✅ TestTaskController - Resultados:', results);
                return results;
            }
            catch (error) {
                console.error('❌ TestTaskController - Erro no teste de busca:', error);
                throw error;
            }
        });
    }
};
exports.TestTaskController = TestTaskController;
__decorate([
    (0, common_1.Get)('search'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], TestTaskController.prototype, "testSearch", null);
exports.TestTaskController = TestTaskController = __decorate([
    (0, swagger_1.ApiTags)('test-tasks'),
    (0, common_1.Controller)('test/tasks'),
    __metadata("design:paramtypes", [task_service_1.TaskService,
        query_parser_service_1.QueryParserService])
], TestTaskController);
//# sourceMappingURL=test-task.controller.js.map