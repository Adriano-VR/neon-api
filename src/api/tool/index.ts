/**
 * Módulo de Tools - Exportações principais
 * Segue os princípios SOLID e Clean Code
 */

// Controllers
export { ToolController } from './tool.controller';

// Services
export { ToolService } from './tool.service';

// DTOs
export { CreateToolDto, CreateToolType } from './dto/create-tool';
export {
  ToolIdDto,
  ToolIdType,
  ToolSlugDto,
  ToolSlugType,
} from './dto/params-tool';
export { UpdateToolType } from './dto/update-tool';

// Schemas Zod
export { CreateToolSchema } from './dto/create-tool';
export { ToolIdSchema, ToolSlugSchema } from './dto/params-tool';
export { UpdateToolSchema } from './dto/update-tool';
