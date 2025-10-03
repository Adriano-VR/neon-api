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
exports.CreateSquadDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
class CreateSquadDto {
}
exports.CreateSquadDto = CreateSquadDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Nome do squad' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateSquadDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Descrição do squad' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateSquadDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'ID do workspace' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateSquadDto.prototype, "workspaceId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Modo de operação do squad',
        enum: ['route', 'coordinate', 'collaborate'],
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateSquadDto.prototype, "mode", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'ID do modelo principal' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateSquadDto.prototype, "modelId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'ID do modelo de raciocínio' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateSquadDto.prototype, "reasoningModelId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Instruções para o squad' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateSquadDto.prototype, "instructions", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Saída esperada do squad' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateSquadDto.prototype, "expectedOutput", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Contexto adicional' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateSquadDto.prototype, "additionalContext", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Critérios de sucesso' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateSquadDto.prototype, "successCriteria", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Usar markdown na resposta' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateSquadDto.prototype, "markdown", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Adicionar data/hora às instruções' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateSquadDto.prototype, "addDatetimeToInstructions", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Adicionar localização às instruções' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateSquadDto.prototype, "addLocationToInstructions", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Adicionar ferramentas dos membros à mensagem do sistema',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateSquadDto.prototype, "addMemberToolsToSystemMessage", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Filtros de conhecimento' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsObject)(),
    __metadata("design:type", Object)
], CreateSquadDto.prototype, "knowledgeFilters", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Habilitar filtros de conhecimento agentic',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateSquadDto.prototype, "enableAgenticKnowledgeFilters", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Formato das referências',
        enum: ['json', 'yaml'],
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateSquadDto.prototype, "referencesFormat", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Contexto do usuário' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsObject)(),
    __metadata("design:type", Object)
], CreateSquadDto.prototype, "context", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Adicionar contexto ao prompt' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateSquadDto.prototype, "addContext", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Habilitar contexto agentic' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateSquadDto.prototype, "enableAgenticContext", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Compartilhar interações dos membros' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateSquadDto.prototype, "shareMemberInteractions", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Ferramenta de informação dos membros' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateSquadDto.prototype, "getMemberInformationTool", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Buscar conhecimento' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateSquadDto.prototype, "searchKnowledge", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Ler histórico do time' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateSquadDto.prototype, "readTeamHistory", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Mostrar chamadas de ferramentas' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateSquadDto.prototype, "showToolCalls", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Limite de chamadas de ferramentas' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateSquadDto.prototype, "toolCallLimit", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Escolha de ferramentas' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsObject)(),
    __metadata("design:type", Object)
], CreateSquadDto.prototype, "toolChoice", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Usar modo JSON' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateSquadDto.prototype, "useJsonMode", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Analisar resposta' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateSquadDto.prototype, "parseResponse", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Habilitar memória agentic' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateSquadDto.prototype, "enableAgenticMemory", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Habilitar memórias do usuário' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateSquadDto.prototype, "enableUserMemories", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Adicionar referências de memória' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateSquadDto.prototype, "addMemoryReferences", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Habilitar resumos de sessão' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateSquadDto.prototype, "enableSessionSummaries", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Adicionar referências de resumo de sessão',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateSquadDto.prototype, "addSessionSummaryReferences", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Adicionar histórico às mensagens' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateSquadDto.prototype, "addHistoryToMessages", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Número de execuções históricas' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateSquadDto.prototype, "numHistoryRuns", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Dados extras' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsObject)(),
    __metadata("design:type", Object)
], CreateSquadDto.prototype, "extraData", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Habilitar raciocínio' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateSquadDto.prototype, "reasoning", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Passos mínimos de raciocínio' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateSquadDto.prototype, "reasoningMinSteps", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Passos máximos de raciocínio' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateSquadDto.prototype, "reasoningMaxSteps", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Stream de resposta' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateSquadDto.prototype, "stream", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Stream de passos intermediários' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateSquadDto.prototype, "streamIntermediateSteps", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Stream de eventos dos membros' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateSquadDto.prototype, "streamMemberEvents", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Armazenar eventos' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateSquadDto.prototype, "storeEvents", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Eventos para pular' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    __metadata("design:type", Array)
], CreateSquadDto.prototype, "eventsToSkip", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'ID do app' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateSquadDto.prototype, "appId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Modo debug' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateSquadDto.prototype, "debugMode", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Mostrar respostas dos membros' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateSquadDto.prototype, "showMembersResponses", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Monitoramento' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateSquadDto.prototype, "monitoring", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Telemetria' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateSquadDto.prototype, "telemetry", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Status do squad' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateSquadDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Squad ativo' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateSquadDto.prototype, "isActive", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Metadados' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsObject)(),
    __metadata("design:type", Object)
], CreateSquadDto.prototype, "metadata", void 0);
//# sourceMappingURL=create-squad.dto.js.map