import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsBoolean, IsInt, IsObject } from 'class-validator';

export class CreatePaymentMethodDto {
  @ApiProperty({ description: 'ID do customer no Stripe' })
  @IsString()
  stripeCustomerId: string;

  @ApiProperty({ description: 'Tipo do método de pagamento' })
  @IsString()
  type: string;

  @ApiProperty({ description: 'Marca do cartão', required: false })
  @IsOptional()
  @IsString()
  cardBrand?: string;

  @ApiProperty({ description: 'Últimos 4 dígitos do cartão', required: false })
  @IsOptional()
  @IsString()
  cardLast4?: string;

  @ApiProperty({ description: 'Mês de expiração do cartão', required: false })
  @IsOptional()
  @IsInt()
  cardExpMonth?: number;

  @ApiProperty({ description: 'Ano de expiração do cartão', required: false })
  @IsOptional()
  @IsInt()
  cardExpYear?: number;

  @ApiProperty({ description: 'Se é o método padrão', required: false, default: false })
  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;

  @ApiProperty({ description: 'Metadados adicionais', required: false })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}

export class UpdatePaymentMethodDto {
  @ApiProperty({ description: 'Se é o método padrão', required: false })
  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;

  @ApiProperty({ description: 'Metadados adicionais', required: false })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}

export class PaymentMethodParamsDto {
  @ApiProperty({ description: 'ID do método de pagamento' })
  @IsString()
  paymentMethodId: string;
}

export class CustomerPaymentMethodsQueryDto {
  @ApiProperty({ description: 'ID do customer no Stripe' })
  @IsString()
  customerId: string;
}
