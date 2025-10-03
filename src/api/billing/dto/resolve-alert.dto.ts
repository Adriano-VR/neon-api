import { IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ResolveAlertParamsDto {
  @ApiProperty({
    description: 'ID do alerta a ser resolvido',
    example: '550e8400-e29b-41d4-a716-446655440001',
  })
  @IsUUID('4', { message: 'alertId deve ser um UUID válido' })
  alertId: string;
}

export class WorkspaceParamsDto {
  @ApiProperty({
    description: 'ID do workspace',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @IsUUID('4', { message: 'workspaceId deve ser um UUID válido' })
  workspaceId: string;
}

export class SubscriptionParamsDto {
  @ApiProperty({
    description: 'ID da assinatura',
    example: 'sub_1234567890abcdef',
  })
  @IsUUID('4', { message: 'subscriptionId deve ser um UUID válido' })
  subscriptionId: string;
}
