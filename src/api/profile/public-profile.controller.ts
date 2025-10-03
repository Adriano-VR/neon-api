import {
  Controller,
  Get,
  HttpException,
  HttpStatus,
  Param,
} from '@nestjs/common';
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { PublicProfileResponseDto } from './dto/public-profile.dto';
import { ProfileService } from './profile.service';

@ApiTags('public-profile')
@Controller('profile/public')
export class PublicProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Get('search/:slug')
  @ApiOperation({
    summary: 'Buscar perfil público por slug',
    description: 'Retorna um perfil específico por slug (endpoint público)',
  })
  @ApiParam({
    name: 'slug',
    description: 'Slug do perfil',
    example: 'joao-silva',
  })
  @ApiResponse({
    status: 200,
    description: 'Perfil encontrado com sucesso',
    type: PublicProfileResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Perfil não encontrado',
  })
  async getProfileBySlug(
    @Param('slug') slug: string,
  ): Promise<PublicProfileResponseDto> {
    console.log(
      '🔍 [PublicProfileController] Buscando perfil público por slug:',
      slug,
    );

    try {
      const profile = await this.profileService.getProfileByUsername(slug);
      console.log(
        '✅ [PublicProfileController] Perfil público encontrado:',
        profile.id,
      );
      return profile;
    } catch (error) {
      console.error(
        '❌ [PublicProfileController] Erro ao buscar perfil público por slug:',
        error.message,
      );
      throw new HttpException(
        `Erro ao buscar perfil: ${error.message}`,
        HttpStatus.NOT_FOUND,
      );
    }
  }
}
