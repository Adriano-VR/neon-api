import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsBoolean,
  IsNumber,
  IsArray,
  IsObject,
} from 'class-validator';

export class CreateSquadDto {
  @ApiProperty({ description: 'Nome do squad' })
  @IsString()
  name: string;

  @ApiPropertyOptional({ description: 'Descrição do squad' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'ID do workspace' })
  @IsString()
  workspaceId: string;

  // Agno Team attributes
  @ApiPropertyOptional({
    description: 'Modo de operação do squad',
    enum: ['route', 'coordinate', 'collaborate'],
  })
  @IsOptional()
  @IsString()
  mode?: string;

  @ApiPropertyOptional({ description: 'ID do modelo principal' })
  @IsOptional()
  @IsString()
  modelId?: string;

  @ApiPropertyOptional({ description: 'ID do modelo de raciocínio' })
  @IsOptional()
  @IsString()
  reasoningModelId?: string;

  @ApiPropertyOptional({ description: 'Instruções para o squad' })
  @IsOptional()
  @IsString()
  instructions?: string;

  @ApiPropertyOptional({ description: 'Saída esperada do squad' })
  @IsOptional()
  @IsString()
  expectedOutput?: string;

  @ApiPropertyOptional({ description: 'Contexto adicional' })
  @IsOptional()
  @IsString()
  additionalContext?: string;

  @ApiPropertyOptional({ description: 'Critérios de sucesso' })
  @IsOptional()
  @IsString()
  successCriteria?: string;

  @ApiPropertyOptional({ description: 'Usar markdown na resposta' })
  @IsOptional()
  @IsBoolean()
  markdown?: boolean;

  @ApiPropertyOptional({ description: 'Adicionar data/hora às instruções' })
  @IsOptional()
  @IsBoolean()
  addDatetimeToInstructions?: boolean;

  @ApiPropertyOptional({ description: 'Adicionar localização às instruções' })
  @IsOptional()
  @IsBoolean()
  addLocationToInstructions?: boolean;

  @ApiPropertyOptional({
    description: 'Adicionar ferramentas dos membros à mensagem do sistema',
  })
  @IsOptional()
  @IsBoolean()
  addMemberToolsToSystemMessage?: boolean;

  @ApiPropertyOptional({ description: 'Filtros de conhecimento' })
  @IsOptional()
  @IsObject()
  knowledgeFilters?: any;

  @ApiPropertyOptional({
    description: 'Habilitar filtros de conhecimento agentic',
  })
  @IsOptional()
  @IsBoolean()
  enableAgenticKnowledgeFilters?: boolean;

  @ApiPropertyOptional({
    description: 'Formato das referências',
    enum: ['json', 'yaml'],
  })
  @IsOptional()
  @IsString()
  referencesFormat?: string;

  @ApiPropertyOptional({ description: 'Contexto do usuário' })
  @IsOptional()
  @IsObject()
  context?: any;

  @ApiPropertyOptional({ description: 'Adicionar contexto ao prompt' })
  @IsOptional()
  @IsBoolean()
  addContext?: boolean;

  @ApiPropertyOptional({ description: 'Habilitar contexto agentic' })
  @IsOptional()
  @IsBoolean()
  enableAgenticContext?: boolean;

  @ApiPropertyOptional({ description: 'Compartilhar interações dos membros' })
  @IsOptional()
  @IsBoolean()
  shareMemberInteractions?: boolean;

  @ApiPropertyOptional({ description: 'Ferramenta de informação dos membros' })
  @IsOptional()
  @IsBoolean()
  getMemberInformationTool?: boolean;

  @ApiPropertyOptional({ description: 'Buscar conhecimento' })
  @IsOptional()
  @IsBoolean()
  searchKnowledge?: boolean;

  @ApiPropertyOptional({ description: 'Ler histórico do time' })
  @IsOptional()
  @IsBoolean()
  readTeamHistory?: boolean;

  @ApiPropertyOptional({ description: 'Mostrar chamadas de ferramentas' })
  @IsOptional()
  @IsBoolean()
  showToolCalls?: boolean;

  @ApiPropertyOptional({ description: 'Limite de chamadas de ferramentas' })
  @IsOptional()
  @IsNumber()
  toolCallLimit?: number;

  @ApiPropertyOptional({ description: 'Escolha de ferramentas' })
  @IsOptional()
  @IsObject()
  toolChoice?: any;

  @ApiPropertyOptional({ description: 'Usar modo JSON' })
  @IsOptional()
  @IsBoolean()
  useJsonMode?: boolean;

  @ApiPropertyOptional({ description: 'Analisar resposta' })
  @IsOptional()
  @IsBoolean()
  parseResponse?: boolean;

  @ApiPropertyOptional({ description: 'Habilitar memória agentic' })
  @IsOptional()
  @IsBoolean()
  enableAgenticMemory?: boolean;

  @ApiPropertyOptional({ description: 'Habilitar memórias do usuário' })
  @IsOptional()
  @IsBoolean()
  enableUserMemories?: boolean;

  @ApiPropertyOptional({ description: 'Adicionar referências de memória' })
  @IsOptional()
  @IsBoolean()
  addMemoryReferences?: boolean;

  @ApiPropertyOptional({ description: 'Habilitar resumos de sessão' })
  @IsOptional()
  @IsBoolean()
  enableSessionSummaries?: boolean;

  @ApiPropertyOptional({
    description: 'Adicionar referências de resumo de sessão',
  })
  @IsOptional()
  @IsBoolean()
  addSessionSummaryReferences?: boolean;

  @ApiPropertyOptional({ description: 'Adicionar histórico às mensagens' })
  @IsOptional()
  @IsBoolean()
  addHistoryToMessages?: boolean;

  @ApiPropertyOptional({ description: 'Número de execuções históricas' })
  @IsOptional()
  @IsNumber()
  numHistoryRuns?: number;

  @ApiPropertyOptional({ description: 'Dados extras' })
  @IsOptional()
  @IsObject()
  extraData?: any;

  @ApiPropertyOptional({ description: 'Habilitar raciocínio' })
  @IsOptional()
  @IsBoolean()
  reasoning?: boolean;

  @ApiPropertyOptional({ description: 'Passos mínimos de raciocínio' })
  @IsOptional()
  @IsNumber()
  reasoningMinSteps?: number;

  @ApiPropertyOptional({ description: 'Passos máximos de raciocínio' })
  @IsOptional()
  @IsNumber()
  reasoningMaxSteps?: number;

  @ApiPropertyOptional({ description: 'Stream de resposta' })
  @IsOptional()
  @IsBoolean()
  stream?: boolean;

  @ApiPropertyOptional({ description: 'Stream de passos intermediários' })
  @IsOptional()
  @IsBoolean()
  streamIntermediateSteps?: boolean;

  @ApiPropertyOptional({ description: 'Stream de eventos dos membros' })
  @IsOptional()
  @IsBoolean()
  streamMemberEvents?: boolean;

  @ApiPropertyOptional({ description: 'Armazenar eventos' })
  @IsOptional()
  @IsBoolean()
  storeEvents?: boolean;

  @ApiPropertyOptional({ description: 'Eventos para pular' })
  @IsOptional()
  @IsArray()
  eventsToSkip?: any[];

  @ApiPropertyOptional({ description: 'ID do app' })
  @IsOptional()
  @IsString()
  appId?: string;

  @ApiPropertyOptional({ description: 'Modo debug' })
  @IsOptional()
  @IsBoolean()
  debugMode?: boolean;

  @ApiPropertyOptional({ description: 'Mostrar respostas dos membros' })
  @IsOptional()
  @IsBoolean()
  showMembersResponses?: boolean;

  @ApiPropertyOptional({ description: 'Monitoramento' })
  @IsOptional()
  @IsBoolean()
  monitoring?: boolean;

  @ApiPropertyOptional({ description: 'Telemetria' })
  @IsOptional()
  @IsBoolean()
  telemetry?: boolean;

  @ApiPropertyOptional({ description: 'Status do squad' })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional({ description: 'Squad ativo' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ description: 'Metadados' })
  @IsOptional()
  @IsObject()
  metadata?: any;
}
