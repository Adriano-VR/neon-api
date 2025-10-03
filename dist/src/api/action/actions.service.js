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
Object.defineProperty(exports, "__esModule", { value: true });
exports.ActionsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
let ActionsService = class ActionsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    findAll() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const actions = yield this.prisma.action.findMany({
                    include: {
                        app: true,
                    },
                });
                const mappedActions = actions.map((action) => ({
                    id: action.id,
                    name: action.name,
                    type: action.type,
                    category: action.category,
                    subcategory: '',
                    icon: action.icon,
                    color: action.color,
                    label: action.label,
                    input: action.input,
                    output: action.output,
                    config: action.config,
                    messageType: action.messageType,
                    stop: action.stop,
                    created_at: action.createdAt.toISOString(),
                    updated_at: action.updatedAt.toISOString(),
                }));
                return {
                    data: mappedActions,
                    message: 'Actions fetched successfully',
                };
            }
            catch (error) {
                throw new common_1.HttpException('Error fetching actions', common_1.HttpStatus.INTERNAL_SERVER_ERROR);
            }
        });
    }
    findOne(id) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const action = yield this.prisma.action.findUnique({
                    where: { id },
                    include: {
                        app: true,
                    },
                });
                if (!action) {
                    throw new common_1.HttpException('Action not found', common_1.HttpStatus.NOT_FOUND);
                }
                const mappedAction = {
                    id: action.id,
                    name: action.name,
                    type: action.type,
                    category: action.category,
                    subcategory: '',
                    icon: action.icon,
                    color: action.color,
                    label: action.label,
                    input: action.input,
                    output: action.output,
                    config: action.config,
                    messageType: action.messageType,
                    stop: action.stop,
                    created_at: action.createdAt.toISOString(),
                    updated_at: action.updatedAt.toISOString(),
                };
                return {
                    data: mappedAction,
                    message: 'Action fetched successfully',
                };
            }
            catch (error) {
                if (error.status === common_1.HttpStatus.NOT_FOUND) {
                    throw error;
                }
                throw new common_1.HttpException('Error fetching action', common_1.HttpStatus.INTERNAL_SERVER_ERROR);
            }
        });
    }
    create(actionData) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const action = yield this.prisma.action.create({
                    data: {
                        id: actionData.id,
                        name: actionData.name,
                        type: actionData.type,
                        category: actionData.category,
                        icon: actionData.icon,
                        color: actionData.color,
                        label: actionData.label,
                        input: actionData.input || {},
                        output: actionData.output || {},
                        config: actionData.config || {},
                        messageType: actionData.messageType,
                        stop: actionData.stop,
                        appId: actionData.app_id,
                    },
                    include: {
                        app: true,
                    },
                });
                const mappedAction = {
                    id: action.id,
                    name: action.name,
                    type: action.type,
                    category: action.category,
                    subcategory: '',
                    icon: action.icon,
                    color: action.color,
                    label: action.label,
                    input: action.input,
                    output: action.output,
                    config: action.config,
                    messageType: action.messageType,
                    stop: action.stop,
                    created_at: action.createdAt.toISOString(),
                    updated_at: action.updatedAt.toISOString(),
                };
                return {
                    data: mappedAction,
                    message: 'Action created successfully',
                };
            }
            catch (error) {
                throw new common_1.HttpException('Error creating action', common_1.HttpStatus.INTERNAL_SERVER_ERROR);
            }
        });
    }
    update(id, actionData) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const existingAction = yield this.prisma.action.findUnique({
                    where: { id },
                });
                if (!existingAction) {
                    throw new common_1.HttpException('Action not found', common_1.HttpStatus.NOT_FOUND);
                }
                const updateData = {};
                if (actionData.name !== undefined)
                    updateData.name = actionData.name;
                if (actionData.type !== undefined)
                    updateData.type = actionData.type;
                if (actionData.category !== undefined)
                    updateData.category = actionData.category;
                if (actionData.icon !== undefined)
                    updateData.icon = actionData.icon;
                if (actionData.color !== undefined)
                    updateData.color = actionData.color;
                if (actionData.label !== undefined)
                    updateData.label = actionData.label;
                if (actionData.input !== undefined)
                    updateData.input = actionData.input;
                if (actionData.output !== undefined)
                    updateData.output = actionData.output;
                if (actionData.config !== undefined)
                    updateData.config = actionData.config;
                if (actionData.messageType !== undefined)
                    updateData.message_type = actionData.messageType;
                if (actionData.stop !== undefined)
                    updateData.stop = actionData.stop;
                if (actionData.app_id !== undefined)
                    updateData.app_id = actionData.app_id;
                const action = yield this.prisma.action.update({
                    where: { id },
                    data: updateData,
                    include: {
                        app: true,
                    },
                });
                const mappedAction = {
                    id: action.id,
                    name: action.name,
                    type: action.type,
                    category: action.category,
                    subcategory: '',
                    icon: action.icon,
                    color: action.color,
                    label: action.label,
                    input: action.input,
                    output: action.output,
                    config: action.config,
                    messageType: action.messageType,
                    stop: action.stop,
                    created_at: action.createdAt.toISOString(),
                    updated_at: action.updatedAt.toISOString(),
                };
                return {
                    data: mappedAction,
                    message: 'Action updated successfully',
                };
            }
            catch (error) {
                if (error.status === common_1.HttpStatus.NOT_FOUND) {
                    throw error;
                }
                throw new common_1.HttpException('Error updating action', common_1.HttpStatus.INTERNAL_SERVER_ERROR);
            }
        });
    }
    remove(id) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const existingAction = yield this.prisma.action.findUnique({
                    where: { id },
                });
                if (!existingAction) {
                    throw new common_1.HttpException('Action not found', common_1.HttpStatus.NOT_FOUND);
                }
                yield this.prisma.action.delete({
                    where: { id },
                });
                return {
                    data: null,
                    message: 'Action deleted successfully',
                };
            }
            catch (error) {
                if (error.status === common_1.HttpStatus.NOT_FOUND) {
                    throw error;
                }
                throw new common_1.HttpException('Error deleting action', common_1.HttpStatus.INTERNAL_SERVER_ERROR);
            }
        });
    }
};
exports.ActionsService = ActionsService;
exports.ActionsService = ActionsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ActionsService);
//# sourceMappingURL=actions.service.js.map