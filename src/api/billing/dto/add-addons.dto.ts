import { IsArray, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AddAddonsDto {
  @ApiProperty({
    description: 'Lista de IDs dos addons a serem adicionados',
    example: ['addon_extra_storage', 'addon_priority_support'],
    type: [String],
  })
  @IsArray({ message: 'addonIds deve ser um array' })
  @IsString({ each: true, message: 'Cada addonId deve ser uma string' })
  addonIds: string[];
}
