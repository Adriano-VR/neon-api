import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, Matches } from 'class-validator';

export class PairingCodeDto {
  @ApiProperty({
    description:
      'Número de telefone no formato internacional (sem + e sem espaços)',
    example: '5511999999999',
  })
  @IsString()
  @IsNotEmpty()
  @Matches(/^\d{10,15}$/, {
    message:
      'Número de telefone deve conter apenas dígitos e ter entre 10 e 15 caracteres',
  })
  phoneNumber: string;
}
