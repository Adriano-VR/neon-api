import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class CreateSessionDto {
  @ApiProperty({
    description: 'Nome descritivo para a sessão',
    example: 'Minha Sessão Principal',
    required: false,
  })
  @IsOptional()
  @IsString()
  name?: string;
  @ApiProperty({
    description: 'ID da integração',
    example: '123',
    required: true,
  })
  @IsString()
  credentialId: string;
}
