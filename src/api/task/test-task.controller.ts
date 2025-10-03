import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { TaskService } from './task.service';
import { QueryParserService } from '../../query-parser/query-parser.service';

@ApiTags('test-tasks')
@Controller('test/tasks')
export class TestTaskController {
  constructor(
    private readonly taskService: TaskService,
    private readonly queryParserService: QueryParserService,
  ) {}

  @Get('search')
  async testSearch(@Query() query: any) {
    try {
      console.log('🔍 TestTaskController - Teste de busca sem autenticação');
      console.log('🔍 TestTaskController - Query recebida:', JSON.stringify(query, null, 2));
      
      // Processar query com o QueryParserService
      const parsedQuery = this.queryParserService.parseQuery(query);
      console.log('🔍 TestTaskController - Query processada:', JSON.stringify(parsedQuery, null, 2));
      
      // Usar workspace fixo para teste
      const testWorkspaceId = '0be79c7a-aaf6-4995-a875-25930fcaf485';
      parsedQuery.where = { ...parsedQuery.where, workspaceId: testWorkspaceId };
      
      console.log('🔍 TestTaskController - Query final:', JSON.stringify(parsedQuery, null, 2));
      
      const results = await this.taskService.findAll(parsedQuery);
      console.log('✅ TestTaskController - Resultados encontrados:', results.length);
      console.log('✅ TestTaskController - Resultados:', results);
      
      return results;
    } catch (error) {
      console.error('❌ TestTaskController - Erro no teste de busca:', error);
      throw error;
    }
  }
}
