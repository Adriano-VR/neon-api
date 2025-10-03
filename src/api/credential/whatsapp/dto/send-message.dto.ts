import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class SendMessageDto {
  @ApiProperty({
    description: 'Número do destinatário (formato: 5511999999999)',
    example: '5511999999999',
  })
  @IsString()
  to: string;

  @ApiProperty({
    description: 'Texto da mensagem',
    example: 'Olá! Como você está?',
  })
  @IsString()
  message: string;
}
