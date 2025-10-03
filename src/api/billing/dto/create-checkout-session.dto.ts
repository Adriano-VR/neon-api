import { IsString, IsUUID, IsUrl, IsEmail, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateCheckoutSessionDto {
  @ApiProperty({
    description: 'ID do workspace',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @IsString({ message: 'workspaceId deve ser uma string' })
  @IsUUID('4', { message: 'workspaceId deve ser um UUID válido' })
  workspaceId: string;

  @ApiProperty({
    description: 'ID do preço no Stripe',
    example: 'price_1234567890abcdef',
  })
  @IsString({ message: 'priceId deve ser uma string' })
  priceId: string;

  @ApiProperty({
    description: 'URL de redirecionamento em caso de sucesso',
    example: 'https://app.supersquad.com/billing/success',
  })
  @IsString({ message: 'successUrl deve ser uma string' })
  @IsUrl(
    {
      protocols: ['http', 'https'],
      require_protocol: true,
      require_tld: false, // Permitir localhost sem TLD
    },
    { message: 'successUrl deve ser uma URL válida' },
  )
  successUrl: string;

  @ApiProperty({
    description: 'URL de redirecionamento em caso de cancelamento',
    example: 'https://app.supersquad.com/billing/cancel',
  })
  @IsString({ message: 'cancelUrl deve ser uma string' })
  @IsUrl(
    {
      protocols: ['http', 'https'],
      require_protocol: true,
      require_tld: false, // Permitir localhost sem TLD
    },
    { message: 'cancelUrl deve ser uma URL válida' },
  )
  cancelUrl: string;

  @ApiPropertyOptional({
    description: 'Email do cliente (opcional)',
    example: 'cliente@exemplo.com',
  })
  @IsOptional()
  @IsEmail({}, { message: 'customerEmail deve ser um email válido' })
  customerEmail?: string;
}
