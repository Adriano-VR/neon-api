"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateThreadSchema = void 0;
const zod_1 = require("zod");
exports.UpdateThreadSchema = zod_1.z.object({
    context: zod_1.z.string().optional(),
    internalId: zod_1.z.string().optional(),
    isActive: zod_1.z.boolean().optional(),
    isArchived: zod_1.z.boolean().optional(),
    isDeleted: zod_1.z.boolean().optional(),
    isMuted: zod_1.z.boolean().optional(),
    isPinned: zod_1.z.boolean().optional(),
    projectStageId: zod_1.z.string().optional(),
    metadata: zod_1.z.record(zod_1.z.any()).optional(),
    redFlag: zod_1.z.boolean().optional(),
    sessionId: zod_1.z.string().optional(),
    isFavorite: zod_1.z.boolean().optional(),
    title: zod_1.z.string().optional(),
    flowId: zod_1.z.string().optional(),
    type: zod_1.z.string().optional(),
    status: zod_1.z.string().optional(),
    startTime: zod_1.z.date().optional(),
    endTime: zod_1.z.date().optional(),
    duration: zod_1.z.number().optional(),
    responsable: zod_1.z.object({
        app: zod_1.z.string(),
        name: zod_1.z.string(),
        entity: zod_1.z.string(),
        identifier: zod_1.z.string(),
    }).optional(),
    agents: zod_1.z.object({
        set: zod_1.z.array(zod_1.z.object({
            id: zod_1.z.string(),
        })),
    }).optional(),
});
//# sourceMappingURL=update-thread.js.map