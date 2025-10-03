import { IsString, IsUrl } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCustomerPortalSessionDto {
  @ApiProperty({
    description: 'ID do workspace',
    example: 'workspace-123',
  })
  @IsString()
  workspaceId: string;

  @ApiProperty({
    description: 'URL de retorno após gerenciar assinatura',
    example: 'https://app.supersquad.com/workspaces/workspace-123?tab=billing',
  })
  @IsUrl()
  returnUrl: string;
}
