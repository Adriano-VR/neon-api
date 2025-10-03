import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

/**
 * Schema para configuração de nodes do React Flow
 */
const NodeSchema = z.object({
  id: z.string(),
  type: z.string(),
  position: z.object({
    x: z.number(),
    y: z.number(),
  }),
  data: z.record(z.any()),
  style: z.record(z.any()).optional(),
  className: z.string().optional(),
  targetPosition: z.enum(['top', 'right', 'bottom', 'left']).optional(),
  sourcePosition: z.enum(['top', 'right', 'bottom', 'left']).optional(),
  hidden: z.boolean().optional(),
  selected: z.boolean().optional(),
  dragging: z.boolean().optional(),
  draggable: z.boolean().optional(),
  selectable: z.boolean().optional(),
  deletable: z.boolean().optional(),
  focusable: z.boolean().optional(),
  connectable: z.boolean().optional(),
});

/**
 * Schema para configuração de edges do React Flow
 */
const EdgeSchema = z.object({
  id: z.string(),
  source: z.string(),
  target: z.string(),
  type: z.string().optional(),
  label: z.string().optional(),
  labelStyle: z.record(z.any()).optional(),
  labelShowBg: z.boolean().optional(),
  labelBgStyle: z.record(z.any()).optional(),
  labelBgPadding: z.array(z.number()).optional(),
  labelBgBorderRadius: z.number().optional(),
  style: z.record(z.any()).optional(),
  animated: z.boolean().optional(),
  hidden: z.boolean().optional(),
  selected: z.boolean().optional(),
  updatable: z.boolean().optional(),
  deletable: z.boolean().optional(),
  focusable: z.boolean().optional(),
  data: z.record(z.any()).optional(),
  className: z.string().optional(),
  interactionWidth: z.number().optional(),
});

/**
 * Schema para configuração de viewport do React Flow
 */
const ViewportSchema = z.object({
  x: z.number(),
  y: z.number(),
  zoom: z.number(),
});

/**
 * Schema para configuração completa do flow
 */
const FlowDefinitionSchema = z.object({
  nodes: z.array(NodeSchema),
  edges: z.array(EdgeSchema),
  viewport: ViewportSchema.optional(),
  metadata: z
    .object({
      name: z.string().optional(),
      description: z.string().optional(),
      version: z.string().optional(),
      author: z.string().optional(),
      createdAt: z.string().optional(),
      updatedAt: z.string().optional(),
    })
    .optional(),
  settings: z
    .object({
      autoLayout: z.boolean().optional(),
      snapToGrid: z.boolean().optional(),
      gridSize: z.number().optional(),
      minZoom: z.number().optional(),
      maxZoom: z.number().optional(),
      defaultZoom: z.number().optional(),
    })
    .optional(),
});

/**
 * Schema para configuração de storage do Agno Workflows v2
 */
const StorageSchema = z.object({
  type: z.enum(['sqlite', 'postgres', 'mysql', 'memory']),
  tableName: z.string().optional(),
  dbFile: z.string().optional(),
  connectionString: z.string().optional(),
  mode: z
    .enum(['workflow_v2', 'workflow_v1'])
    .optional()
    .default('workflow_v2'),
});

/**
 * Schema para configuração de sessão do workflow
 */
const WorkflowSessionSchema = z.object({
  sessionId: z.string().uuid().optional(),
  sessionName: z.string().optional(),
  userId: z.string().optional(),
  workflowSessionId: z.string().uuid().optional(),
  workflowSessionState: z.record(z.any()).optional(),
  debugMode: z.boolean().optional().default(false),
  stream: z.boolean().optional(),
  streamIntermediateSteps: z.boolean().optional().default(false),
  storeEvents: z.boolean().optional().default(false),
  eventsToSkip: z.array(z.string()).optional(),
});

/**
 * Schema de validação para criação de flows
 * Baseado na documentação oficial do Agno Workflows v2
 * https://docs.agno.com/reference/workflows_2
 */
export const CreateFlowSchema = z.object({
  // Identificação básica
  name: z
    .string()
    .min(1, 'Nome é obrigatório')
    .max(100, 'Nome deve ter no máximo 100 caracteres')
    .trim(),

  workflowId: z.string().uuid('Workflow ID deve ser um UUID válido').optional(),

  description: z
    .string()
    .max(500, 'Descrição deve ter no máximo 500 caracteres')
    .trim()
    .optional(),

  workspaceId: z
    .string()
    .uuid('Workspace ID deve ser um UUID válido')
    .optional(),

  // Configuração do workflow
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

  // Storage configuration (Agno Workflows v2)
  storage: StorageSchema.optional(),

  // Session configuration (Agno Workflows v2)
  session: WorkflowSessionSchema.optional(),

  // Status e controle
  status: z
    .enum(['ACTIVE', 'INACTIVE', 'PENDING', 'DRAFT'])
    .optional()
    .default('DRAFT'),

  // Configurações de execução
  debugMode: z.boolean().optional().default(false),
  stream: z.boolean().optional(),
  streamIntermediateSteps: z.boolean().optional().default(false),
  storeEvents: z.boolean().optional().default(false),
  eventsToSkip: z.array(z.string()).optional(),
});

/**
 * DTO para criação de flows com validação Zod
 * Implementa o princípio de responsabilidade única (SRP)
 */
export class CreateFlowDto extends createZodDto(CreateFlowSchema) {}

/**
 * Tipo TypeScript derivado do schema Zod
 * Garante type safety em tempo de compilação
 */
export type CreateFlowType = z.infer<typeof CreateFlowSchema>;
