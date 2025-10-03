import {
  Body,
  Controller,
  Delete,
  Get,
  HttpException,
  HttpStatus,
  Param,
  Post,
  Put,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/jwt.auth.guard';
import { CreateLinkDto, LinkResponseDto, UpdateLinkDto } from './dto/link.dto';
import {
  CreateProfileDto,
  ProfileResponseDto,
  ProfileStatsDto,
  UpdateProfileDto,
} from './dto/profile.dto';
import {
  PublicProfileResponseDto,
  UpdatePublicProfileDto,
} from './dto/public-profile.dto';
import { ProfileService } from './profile.service';

@ApiTags('profile')
@Controller('profile')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Post()
  @ApiOperation({
    summary: 'Criar novo perfil',
    description: 'Cria um novo perfil para o usuário autenticado',
  })
  @ApiBody({
    type: CreateProfileDto,
    description: 'Dados do perfil a ser criado',
  })
  @ApiResponse({
    status: 201,
    description: 'Perfil criado com sucesso',
    type: ProfileResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Dados inválidos ou perfil já existe',
  })
  @ApiResponse({
    status: 401,
    description: 'Não autorizado',
  })
  async createProfile(
    @Body() createProfileDto: CreateProfileDto,
    @Request() req,
  ): Promise<ProfileResponseDto> {
    console.log('🎯 [ProfileController] Criando novo perfil...');
    console.log(
      '📝 Dados recebidos:',
      JSON.stringify(createProfileDto, null, 2),
    );

    try {
      const profile = await this.profileService.createProfile(
        createProfileDto,
        req.user.id,
      );
      console.log(
        '✅ [ProfileController] Perfil criado com sucesso:',
        profile.id,
      );
      return profile;
    } catch (error) {
      console.error(
        '❌ [ProfileController] Erro ao criar perfil:',
        error.message,
      );
      throw new HttpException(
        `Erro ao criar perfil: ${error.message}`,
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Get()
  @ApiOperation({
    summary: 'Listar todos os perfis',
    description: 'Retorna uma lista paginada de perfis com opção de busca',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    description: 'Número da página',
    type: Number,
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    description: 'Número de itens por página',
    type: Number,
    example: 10,
  })
  @ApiQuery({
    name: 'search',
    required: false,
    description: 'Termo de busca',
    type: String,
    example: 'João',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de perfis retornada com sucesso',
    schema: {
      type: 'object',
      properties: {
        profiles: {
          type: 'array',
          items: { $ref: '#/components/schemas/ProfileResponseDto' },
        },
        total: { type: 'number' },
        page: { type: 'number' },
        limit: { type: 'number' },
      },
    },
  })
  async getAllProfiles(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('search') search?: string,
  ): Promise<{
    profiles: ProfileResponseDto[];
    total: number;
    page: number;
    limit: number;
  }> {
    console.log('🔍 [ProfileController] Buscando perfis...');
    console.log('📝 Parâmetros:', { page, limit, search });

    try {
      const result = await this.profileService.getAllProfiles(
        page,
        limit,
        search,
      );
      console.log(
        '✅ [ProfileController] Perfis encontrados:',
        result.profiles.length,
      );
      return result;
    } catch (error) {
      console.error(
        '❌ [ProfileController] Erro ao buscar perfis:',
        error.message,
      );
      throw new HttpException(
        `Erro ao buscar perfis: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('me')
  @ApiOperation({
    summary: 'Obter perfil do usuário autenticado',
    description: 'Retorna o perfil completo do usuário logado',
  })
  @ApiResponse({
    status: 200,
    description: 'Perfil retornado com sucesso',
    type: ProfileResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Perfil não encontrado',
  })
  @ApiResponse({
    status: 401,
    description: 'Não autorizado',
  })
  async getMyProfile(@Request() req): Promise<ProfileResponseDto> {
    console.log('👤 [ProfileController] Buscando perfil do usuário...');
    console.log('🆔 User ID:', req.user.id);

    try {
      const profile = await this.profileService.getProfileByUserId(req.user.id);
      console.log('✅ [ProfileController] Perfil encontrado:', profile.id);
      return profile;
    } catch (error) {
      console.error(
        '❌ [ProfileController] Erro ao buscar perfil:',
        error.message,
      );
      throw new HttpException(
        `Erro ao buscar perfil: ${error.message}`,
        HttpStatus.NOT_FOUND,
      );
    }
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Obter perfil por ID',
    description: 'Retorna um perfil específico pelo ID',
  })
  @ApiParam({
    name: 'id',
    description: 'ID do perfil',
    example: 'user-123',
  })
  @ApiResponse({
    status: 200,
    description: 'Perfil retornado com sucesso',
    type: ProfileResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Perfil não encontrado',
  })
  async getProfileById(@Param('id') id: string): Promise<ProfileResponseDto> {
    console.log('🔍 [ProfileController] Buscando perfil por ID...');
    console.log('🆔 Profile ID:', id);

    try {
      const profile = await this.profileService.getProfileById(id);
      console.log('✅ [ProfileController] Perfil encontrado:', profile.id);
      return profile;
    } catch (error) {
      console.error(
        '❌ [ProfileController] Erro ao buscar perfil:',
        error.message,
      );
      throw new HttpException(
        `Erro ao buscar perfil: ${error.message}`,
        HttpStatus.NOT_FOUND,
      );
    }
  }

  @Put('me')
  @ApiOperation({
    summary: 'Atualizar perfil do usuário autenticado',
    description: 'Atualiza o perfil do usuário logado',
  })
  @ApiBody({
    type: UpdateProfileDto,
    description: 'Dados do perfil a serem atualizados',
  })
  @ApiResponse({
    status: 200,
    description: 'Perfil atualizado com sucesso',
    type: ProfileResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Dados inválidos',
  })
  @ApiResponse({
    status: 404,
    description: 'Perfil não encontrado',
  })
  async updateMyProfile(
    @Body() updateProfileDto: UpdateProfileDto,
    @Request() req,
  ): Promise<ProfileResponseDto> {
    console.log('🔄 [ProfileController] Atualizando perfil...');
    console.log(
      '📝 Dados recebidos:',
      JSON.stringify(updateProfileDto, null, 2),
    );

    try {
      const profile = await this.profileService.updateProfileByUserId(
        req.user.id,
        updateProfileDto,
      );
      console.log(
        '✅ [ProfileController] Perfil atualizado com sucesso:',
        profile.id,
      );
      return profile;
    } catch (error) {
      console.error(
        '❌ [ProfileController] Erro ao atualizar perfil:',
        error.message,
      );
      throw new HttpException(
        `Erro ao atualizar perfil: ${error.message}`,
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Put('me/public')
  @ApiOperation({
    summary: 'Atualizar perfil público do usuário autenticado',
    description:
      'Atualiza os dados públicos do perfil (canais, tribos, projetos, interesses)',
  })
  @ApiBody({
    type: UpdatePublicProfileDto,
    description: 'Dados públicos do perfil a serem atualizados',
  })
  @ApiResponse({
    status: 200,
    description: 'Perfil público atualizado com sucesso',
    type: PublicProfileResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Dados inválidos',
  })
  @ApiResponse({
    status: 404,
    description: 'Perfil não encontrado',
  })
  async updateMyPublicProfile(
    @Body() updatePublicProfileDto: UpdatePublicProfileDto,
    @Request() req,
  ): Promise<PublicProfileResponseDto> {
    console.log('🌐 [ProfileController] Atualizando perfil público...');
    console.log('🆔 User ID:', req.user.id);
    console.log(
      '📝 Dados recebidos (raw):',
      JSON.stringify(updatePublicProfileDto, null, 2),
    );

    // Log detalhado da estrutura dos links
    if (updatePublicProfileDto.links) {
      console.log('🔗 Links recebidos:');
      updatePublicProfileDto.links.forEach((link, index) => {
        console.log(`  Link ${index}:`, JSON.stringify(link, null, 2));
        console.log(`  Link ${index} tipo:`, typeof link);
        console.log(`  Link ${index} chaves:`, Object.keys(link));
        if (typeof link === 'object' && link !== null) {
          console.log(
            `  Link ${index} propriedades:`,
            Object.getOwnPropertyNames(link),
          );
        }
      });
    }

    // Teste simples para verificar se o problema está na validação
    console.log('🧪 [ProfileController] Teste de validação:');
    console.log(
      '  - updatePublicProfileDto é objeto?',
      typeof updatePublicProfileDto === 'object',
    );
    console.log(
      '  - updatePublicProfileDto tem links?',
      'links' in updatePublicProfileDto,
    );
    console.log(
      '  - links é array?',
      Array.isArray(updatePublicProfileDto.links),
    );
    if (
      updatePublicProfileDto.links &&
      Array.isArray(updatePublicProfileDto.links)
    ) {
      console.log(
        '  - primeiro link é objeto?',
        typeof updatePublicProfileDto.links[0] === 'object',
      );
      if (updatePublicProfileDto.links[0]) {
        console.log(
          '  - primeiro link tem type?',
          'type' in updatePublicProfileDto.links[0],
        );
        console.log(
          '  - primeiro link tem value?',
          'value' in updatePublicProfileDto.links[0],
        );
        console.log(
          '  - primeiro link tem property?',
          'property' in updatePublicProfileDto.links[0],
        );
      }
    }

    try {
      const profile = await this.profileService.updatePublicProfileByUserId(
        req.user.id,
        updatePublicProfileDto,
      );
      console.log(
        '✅ [ProfileController] Perfil público atualizado com sucesso:',
        profile.id,
      );
      return profile;
    } catch (error) {
      console.error(
        '❌ [ProfileController] Erro ao atualizar perfil público:',
        error.message,
      );
      console.error('❌ [ProfileController] Stack trace:', error.stack);

      // Se for erro de validação, retornar detalhes
      if (error.message && error.message.includes('property')) {
        console.error('❌ [ProfileController] Erro de validação detectado');
        throw new HttpException(
          {
            message: 'Estrutura de dados inválida',
            error: 'Bad Request',
            statusCode: 400,
            details: error.message,
          },
          HttpStatus.BAD_REQUEST,
        );
      }

      throw new HttpException(
        {
          message: `Erro ao atualizar perfil público: ${error.message}`,
          error: 'Bad Request',
          statusCode: 400,
        },
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Put('me/picture')
  @ApiOperation({
    summary: 'Atualizar foto de perfil',
    description: 'Atualiza apenas a foto de perfil do usuário logado',
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        profilePictureUrl: {
          type: 'string',
          description: 'URL da nova foto de perfil',
          example: 'https://example.com/photo.jpg',
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Foto de perfil atualizada com sucesso',
    type: ProfileResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'URL inválida',
  })
  @ApiResponse({
    status: 404,
    description: 'Perfil não encontrado',
  })
  async updateMyProfilePicture(
    @Body() body: { profilePictureUrl: string },
    @Request() req,
  ): Promise<ProfileResponseDto> {
    console.log('📸 [ProfileController] Atualizando foto de perfil...');
    console.log('🖼️ Nova URL:', body.profilePictureUrl);

    try {
      const profile = await this.profileService.updateProfilePictureByUserId(
        req.user.id,
        body.profilePictureUrl,
      );
      console.log(
        '✅ [ProfileController] Foto de perfil atualizada com sucesso:',
        profile.id,
      );
      return profile;
    } catch (error) {
      console.error(
        '❌ [ProfileController] Erro ao atualizar foto de perfil:',
        error.message,
      );
      throw new HttpException(
        `Erro ao atualizar foto de perfil: ${error.message}`,
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Put('me/selected-workspace')
  @ApiOperation({
    summary: 'Atualizar workspace selecionado',
    description: 'Atualiza o workspace selecionado do usuário logado',
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        workspaceId: {
          type: 'string',
          description: 'ID do workspace a ser selecionado',
          example: 'workspace-123',
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Workspace selecionado atualizado com sucesso',
    type: ProfileResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'ID do workspace inválido',
  })
  @ApiResponse({
    status: 404,
    description: 'Perfil ou workspace não encontrado',
  })
  async updateMySelectedWorkspace(
    @Body() body: { workspaceId: string },
    @Request() req,
  ): Promise<ProfileResponseDto> {
    console.log('🏢 [ProfileController] Atualizando workspace selecionado...');
    console.log('🏢 Workspace ID:', body.workspaceId);

    try {
      const profile = await this.profileService.updateSelectedWorkspaceByUserId(
        req.user.id,
        body.workspaceId,
      );
      console.log(
        '✅ [ProfileController] Workspace selecionado atualizado com sucesso:',
        profile.id,
      );
      return profile;
    } catch (error) {
      console.error(
        '❌ [ProfileController] Erro ao atualizar workspace selecionado:',
        error.message,
      );
      throw new HttpException(
        `Erro ao atualizar workspace selecionado: ${error.message}`,
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Put(':id')
  @ApiOperation({
    summary: 'Atualizar perfil por ID',
    description: 'Atualiza um perfil específico pelo ID (apenas admin)',
  })
  @ApiParam({
    name: 'id',
    description: 'ID do perfil',
    example: 'user-123',
  })
  @ApiBody({
    type: UpdateProfileDto,
    description: 'Dados do perfil a serem atualizados',
  })
  @ApiResponse({
    status: 200,
    description: 'Perfil atualizado com sucesso',
    type: ProfileResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Dados inválidos',
  })
  @ApiResponse({
    status: 404,
    description: 'Perfil não encontrado',
  })
  async updateProfile(
    @Param('id') id: string,
    @Body() updateProfileDto: UpdateProfileDto,
  ): Promise<ProfileResponseDto> {
    console.log('🔄 [ProfileController] Atualizando perfil por ID...');
    console.log('🆔 Profile ID:', id);
    console.log(
      '📝 Dados recebidos:',
      JSON.stringify(updateProfileDto, null, 2),
    );

    try {
      const profile = await this.profileService.updateProfile(
        id,
        updateProfileDto,
      );
      console.log(
        '✅ [ProfileController] Perfil atualizado com sucesso:',
        profile.id,
      );
      return profile;
    } catch (error) {
      console.error(
        '❌ [ProfileController] Erro ao atualizar perfil:',
        error.message,
      );
      throw new HttpException(
        `Erro ao atualizar perfil: ${error.message}`,
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Delete('me')
  @ApiOperation({
    summary: 'Deletar perfil do usuário autenticado',
    description: 'Remove o perfil do usuário logado',
  })
  @ApiResponse({
    status: 200,
    description: 'Perfil deletado com sucesso',
    schema: {
      type: 'object',
      properties: {
        message: {
          type: 'string',
          example: 'Perfil deletado com sucesso',
        },
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Perfil não encontrado',
  })
  async deleteMyProfile(@Request() req): Promise<{ message: string }> {
    console.log('🗑️ [ProfileController] Deletando perfil do usuário...');
    console.log('🆔 User ID:', req.user.id);

    try {
      await this.profileService.deleteProfileByUserId(req.user.id);
      console.log('✅ [ProfileController] Perfil deletado com sucesso');
      return { message: 'Perfil deletado com sucesso' };
    } catch (error) {
      console.error(
        '❌ [ProfileController] Erro ao deletar perfil:',
        error.message,
      );
      throw new HttpException(
        `Erro ao deletar perfil: ${error.message}`,
        HttpStatus.NOT_FOUND,
      );
    }
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Deletar perfil por ID',
    description: 'Remove um perfil específico pelo ID (apenas admin)',
  })
  @ApiParam({
    name: 'id',
    description: 'ID do perfil',
    example: 'user-123',
  })
  @ApiResponse({
    status: 200,
    description: 'Perfil deletado com sucesso',
    schema: {
      type: 'object',
      properties: {
        message: {
          type: 'string',
          example: 'Perfil deletado com sucesso',
        },
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Perfil não encontrado',
  })
  async deleteProfile(@Param('id') id: string): Promise<{ message: string }> {
    console.log('🗑️ [ProfileController] Deletando perfil por ID...');
    console.log('🆔 Profile ID:', id);

    try {
      await this.profileService.deleteProfile(id);
      console.log('✅ [ProfileController] Perfil deletado com sucesso');
      return { message: 'Perfil deletado com sucesso' };
    } catch (error) {
      console.error(
        '❌ [ProfileController] Erro ao deletar perfil:',
        error.message,
      );
      throw new HttpException(
        `Erro ao deletar perfil: ${error.message}`,
        HttpStatus.NOT_FOUND,
      );
    }
  }

  @Get('username/:username')
  @ApiOperation({
    summary: 'Obter perfil por username',
    description: 'Retorna um perfil específico pelo username',
  })
  @ApiParam({
    name: 'username',
    description: 'Username do perfil',
    example: 'joao-silva',
  })
  @ApiResponse({
    status: 200,
    description: 'Perfil retornado com sucesso',
    type: ProfileResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Perfil não encontrado',
  })
  async getProfileByUsername(
    @Param('username') username: string,
  ): Promise<PublicProfileResponseDto> {
    console.log('🔍 [ProfileController] Buscando perfil por username...');
    console.log('👤 Username:', username);

    try {
      const profile = await this.profileService.getProfileByUsername(username);
      console.log('✅ [ProfileController] Perfil encontrado:', profile.id);
      return profile;
    } catch (error) {
      console.error(
        '❌ [ProfileController] Erro ao buscar perfil:',
        error.message,
      );
      throw new HttpException(
        `Erro ao buscar perfil: ${error.message}`,
        HttpStatus.NOT_FOUND,
      );
    }
  }

  @Get('me/stats')
  @ApiOperation({
    summary: 'Obter estatísticas do perfil',
    description: 'Retorna estatísticas do perfil do usuário logado',
  })
  @ApiResponse({
    status: 200,
    description: 'Estatísticas retornadas com sucesso',
    type: ProfileStatsDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Perfil não encontrado',
  })
  async getMyProfileStats(@Request() req): Promise<ProfileStatsDto> {
    console.log('📊 [ProfileController] Buscando estatísticas do perfil...');
    console.log('🆔 User ID:', req.user.id);

    try {
      const stats = await this.profileService.getProfileStatsByUserId(
        req.user.id,
      );
      console.log('✅ [ProfileController] Estatísticas encontradas');
      return stats;
    } catch (error) {
      console.error(
        '❌ [ProfileController] Erro ao buscar estatísticas:',
        error.message,
      );
      throw new HttpException(
        `Erro ao buscar estatísticas: ${error.message}`,
        HttpStatus.NOT_FOUND,
      );
    }
  }

  // ===== ENDPOINTS DE LINK =====

  @Post('me/links')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Criar link para o perfil do usuário' })
  @ApiResponse({
    status: 201,
    description: 'Link criado com sucesso',
    type: LinkResponseDto,
  })
  async createLink(
    @Request() req: any,
    @Body() createLinkDto: CreateLinkDto,
  ): Promise<LinkResponseDto> {
    console.log('🔗 [ProfileController] Criando link...');
    return this.profileService.createLinkByUserId(req.user.id, createLinkDto);
  }

  @Get('me/links')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Buscar links do perfil do usuário' })
  @ApiResponse({
    status: 200,
    description: 'Links encontrados',
    type: [LinkResponseDto],
  })
  async getLinks(@Request() req: any): Promise<LinkResponseDto[]> {
    console.log('🔗 [ProfileController] Buscando links...');
    return this.profileService.getLinksByUserId(req.user.id);
  }

  @Put('me/links/:id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Atualizar link do perfil do usuário' })
  @ApiResponse({
    status: 200,
    description: 'Link atualizado com sucesso',
    type: LinkResponseDto,
  })
  async updateLink(
    @Param('id') id: string,
    @Body() updateLinkDto: UpdateLinkDto,
  ): Promise<LinkResponseDto> {
    console.log('🔗 [ProfileController] Atualizando link...');
    return this.profileService.updateLinkById(id, updateLinkDto);
  }

  @Delete('me/links/:id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Deletar link do perfil do usuário' })
  @ApiResponse({ status: 200, description: 'Link deletado com sucesso' })
  async deleteLink(@Param('id') id: string): Promise<void> {
    console.log('🔗 [ProfileController] Deletando link...');
    return this.profileService.deleteLinkById(id);
  }
}
