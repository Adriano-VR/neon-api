import { IsString, IsUUID, IsArray, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateSubscriptionDto {
  @ApiProperty({
    description: 'ID do workspace',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @IsString({ message: 'workspaceId deve ser uma string' })
  @IsUUID('4', { message: 'workspaceId deve ser um UUID válido' })
  workspaceId: string;

  @ApiProperty({
    description: 'ID do plano escolhido',
    example: 'plan_basic_monthly',
  })
  @IsString({ message: 'planId deve ser uma string' })
  planId: string;

  @ApiPropertyOptional({
    description: 'Lista de IDs dos addons opcionais',
    example: ['addon_extra_storage', 'addon_priority_support'],
    type: [String],
  })
  @IsOptional()
  @IsArray({ message: 'addonIds deve ser um array' })
  @IsString({ each: true, message: 'Cada addonId deve ser uma string' })
  addonIds?: string[];
}
