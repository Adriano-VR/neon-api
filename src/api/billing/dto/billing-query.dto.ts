import { IsUUID, IsOptional, IsBoolean } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';

export class BillingQueryDto {
  @ApiPropertyOptional({
    description: 'ID do workspace (opcional para filtrar planos)',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @IsOptional()
  @IsUUID('4', { message: 'workspaceId deve ser um UUID válido' })
  workspaceId?: string;
}

export class AlertsQueryDto {
  @ApiPropertyOptional({
    description: 'Filtrar alertas por status de resolução',
    example: false,
  })
  @IsOptional()
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  @IsBoolean({ message: 'isResolved deve ser um boolean' })
  isResolved?: boolean;
}
