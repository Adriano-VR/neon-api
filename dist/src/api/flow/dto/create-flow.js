"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateFlowDto = exports.CreateFlowSchema = void 0;
const nestjs_zod_1 = require("nestjs-zod");
const zod_1 = require("zod");
const NodeSchema = zod_1.z.object({
    id: zod_1.z.string(),
    type: zod_1.z.string(),
    position: zod_1.z.object({
        x: zod_1.z.number(),
        y: zod_1.z.number(),
    }),
    data: zod_1.z.record(zod_1.z.any()),
    style: zod_1.z.record(zod_1.z.any()).optional(),
    className: zod_1.z.string().optional(),
    targetPosition: zod_1.z.enum(['top', 'right', 'bottom', 'left']).optional(),
    sourcePosition: zod_1.z.enum(['top', 'right', 'bottom', 'left']).optional(),
    hidden: zod_1.z.boolean().optional(),
    selected: zod_1.z.boolean().optional(),
    dragging: zod_1.z.boolean().optional(),
    draggable: zod_1.z.boolean().optional(),
    selectable: zod_1.z.boolean().optional(),
    deletable: zod_1.z.boolean().optional(),
    focusable: zod_1.z.boolean().optional(),
    connectable: zod_1.z.boolean().optional(),
});
const EdgeSchema = zod_1.z.object({
    id: zod_1.z.string(),
    source: zod_1.z.string(),
    target: zod_1.z.string(),
    type: zod_1.z.string().optional(),
    label: zod_1.z.string().optional(),
    labelStyle: zod_1.z.record(zod_1.z.any()).optional(),
    labelShowBg: zod_1.z.boolean().optional(),
    labelBgStyle: zod_1.z.record(zod_1.z.any()).optional(),
    labelBgPadding: zod_1.z.array(zod_1.z.number()).optional(),
    labelBgBorderRadius: zod_1.z.number().optional(),
    style: zod_1.z.record(zod_1.z.any()).optional(),
    animated: zod_1.z.boolean().optional(),
    hidden: zod_1.z.boolean().optional(),
    selected: zod_1.z.boolean().optional(),
    updatable: zod_1.z.boolean().optional(),
    deletable: zod_1.z.boolean().optional(),
    focusable: zod_1.z.boolean().optional(),
    data: zod_1.z.record(zod_1.z.any()).optional(),
    className: zod_1.z.string().optional(),
    interactionWidth: zod_1.z.number().optional(),
});
const ViewportSchema = zod_1.z.object({
    x: zod_1.z.number(),
    y: zod_1.z.number(),
    zoom: zod_1.z.number(),
});
const FlowDefinitionSchema = zod_1.z.object({
    nodes: zod_1.z.array(NodeSchema),
    edges: zod_1.z.array(EdgeSchema),
    viewport: ViewportSchema.optional(),
    metadata: zod_1.z
        .object({
        name: zod_1.z.string().optional(),
        description: zod_1.z.string().optional(),
        version: zod_1.z.string().optional(),
        author: zod_1.z.string().optional(),
        createdAt: zod_1.z.string().optional(),
        updatedAt: zod_1.z.string().optional(),
    })
        .optional(),
    settings: zod_1.z
        .object({
        autoLayout: zod_1.z.boolean().optional(),
        snapToGrid: zod_1.z.boolean().optional(),
        gridSize: zod_1.z.number().optional(),
        minZoom: zod_1.z.number().optional(),
        maxZoom: zod_1.z.number().optional(),
        defaultZoom: zod_1.z.number().optional(),
    })
        .optional(),
});
const StorageSchema = zod_1.z.object({
    type: zod_1.z.enum(['sqlite', 'postgres', 'mysql', 'memory']),
    tableName: zod_1.z.string().optional(),
    dbFile: zod_1.z.string().optional(),
    connectionString: zod_1.z.string().optional(),
    mode: zod_1.z
        .enum(['workflow_v2', 'workflow_v1'])
        .optional()
        .default('workflow_v2'),
});
const WorkflowSessionSchema = zod_1.z.object({
    sessionId: zod_1.z.string().uuid().optional(),
    sessionName: zod_1.z.string().optional(),
    userId: zod_1.z.string().optional(),
    workflowSessionId: zod_1.z.string().uuid().optional(),
    workflowSessionState: zod_1.z.record(zod_1.z.any()).optional(),
    debugMode: zod_1.z.boolean().optional().default(false),
    stream: zod_1.z.boolean().optional(),
    streamIntermediateSteps: zod_1.z.boolean().optional().default(false),
    storeEvents: zod_1.z.boolean().optional().default(false),
    eventsToSkip: zod_1.z.array(zod_1.z.string()).optional(),
});
exports.CreateFlowSchema = zod_1.z.object({
    name: zod_1.z
        .string()
        .min(1, 'Nome é obrigatório')
        .max(100, 'Nome deve ter no máximo 100 caracteres')
        .trim(),
    workflowId: zod_1.z.string().uuid('Workflow ID deve ser um UUID válido').optional(),
    description: zod_1.z
        .string()
        .max(500, 'Descrição deve ter no máximo 500 caracteres')
        .trim()
        .optional(),
    workspaceId: zod_1.z
        .string()
        .uuid('Workspace ID deve ser um UUID válido')
        .optional(),
    definition: FlowDefinitionSchema.optional().default({
        nodes: [],
        edges: [],
        metadata: {},
        settings: {
            autoLayout: false,
            snapToGrid: true,
            gridSize: 20,
            minZoom: 0.1,
            maxZoom: 4,
            defaultZoom: 1,
        },
    }),
    storage: StorageSchema.optional(),
    session: WorkflowSessionSchema.optional(),
    status: zod_1.z
        .enum(['ACTIVE', 'INACTIVE', 'PENDING', 'DRAFT'])
        .optional()
        .default('DRAFT'),
    debugMode: zod_1.z.boolean().optional().default(false),
    stream: zod_1.z.boolean().optional(),
    streamIntermediateSteps: zod_1.z.boolean().optional().default(false),
    storeEvents: zod_1.z.boolean().optional().default(false),
    eventsToSkip: zod_1.z.array(zod_1.z.string()).optional(),
});
class CreateFlowDto extends (0, nestjs_zod_1.createZodDto)(exports.CreateFlowSchema) {
}
exports.CreateFlowDto = CreateFlowDto;
//# sourceMappingURL=create-flow.js.map