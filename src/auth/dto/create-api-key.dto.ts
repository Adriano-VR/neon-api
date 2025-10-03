import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class CreateApiKeyDto {
  @ApiProperty({
    description: 'Nome descritivo para a API key',
    example: 'Minha API Key Principal',
    required: false,
  })
  @IsOptional()
  @IsString()
  name?: string;
}
