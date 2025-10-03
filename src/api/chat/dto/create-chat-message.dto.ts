import { IsString, IsNotEmpty, IsUUID, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateChatMessageDto {
  @ApiProperty({
    description: 'Mensagem do usuário',
    example: 'Olá, como você pode me ajudar?',
  })
  @IsString()
  @IsNotEmpty()
  message: string;

  @ApiProperty({
    description: 'ID do agente',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsUUID()
  @IsNotEmpty()
  agentId: string;

  @ApiProperty({
    description: 'ID do usuário (opcional, será usado o usuário autenticado)',
    example: '123e4567-e89b-12d3-a456-426614174000',
    required: false,
  })
  @IsOptional()
  userId?: string;

  @ApiProperty({
    description:
      'ID da thread (opcional, se não fornecido será criada uma nova)',
    example: '123e4567-e89b-12d3-a456-426614174000',
    required: false,
  })
  @IsOptional()
  threadId?: string;
}
