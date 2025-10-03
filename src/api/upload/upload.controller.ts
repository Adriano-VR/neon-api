import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpException,
  HttpStatus,
  Param,
  Post,
  Request,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { JwtAuthGuard } from 'src/auth/jwt.auth.guard';
import { UploadService } from '../../common/services/upload.service';

@ApiTags('upload')
@Controller('upload')
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  @Post('profile-picture')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Upload de foto de perfil' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file'))
  async uploadProfilePicture(
    @Request() req,
    @UploadedFile() file: Express.Multer.File,
  ) {
    console.log('📤 [UploadController] Upload de foto de perfil iniciado...');
    console.log('👤 User ID:', req.user?.id);
    console.log('🔐 Auth Headers:', req.headers.authorization);
    console.log('🍪 Cookies:', req.headers.cookie);

    if (!file) {
      console.error('❌ [UploadController] Nenhum arquivo enviado');
      throw new BadRequestException('Nenhum arquivo enviado');
    }

    console.log('📁 File Info:', {
      originalname: file.originalname,
      mimetype: file.mimetype,
      size: file.size,
    });

    // Validar arquivo
    if (!this.uploadService.validateImageFile(file)) {
      console.error('❌ [UploadController] Arquivo inválido');
      throw new BadRequestException(
        'Arquivo inválido. Apenas imagens JPEG, PNG ou WebP até 5MB são permitidas.',
      );
    }

    try {
      const { fileKey, publicUrl } = await this.uploadService.uploadFile(
        file,
        'profile-pictures',
      );

      console.log('✅ [UploadController] Upload de foto de perfil concluído');
      console.log('🔑 File Key:', fileKey);
      console.log('🌐 URL pública:', publicUrl);

      return {
        fileKey,
        publicUrl,
        message: 'Foto de perfil enviada com sucesso',
      };
    } catch (error) {
      console.error('❌ [UploadController] Erro no upload:', error.message);
      throw new HttpException(
        `Erro no upload: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post('knowledge/:workspaceId/:vectorStorageId')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Upload de arquivo para base de conhecimento' })
  @ApiConsumes('multipart/form-data')
  @ApiParam({ name: 'workspaceId', description: 'ID do workspace' })
  @ApiParam({ name: 'vectorStorageId', description: 'ID do vector storage' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
        fileName: {
          type: 'string',
          description: 'Nome personalizado para o arquivo (opcional)',
        },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file'))
  async uploadKnowledgeFile(
    @Request() req,
    @Param('workspaceId') workspaceId: string,
    @Param('vectorStorageId') vectorStorageId: string,
    @Body() body: { fileName?: string },
    @UploadedFile() file: Express.Multer.File,
  ) {
    console.log(
      '📚 [UploadController] Upload de arquivo de conhecimento iniciado...',
    );
    console.log('👤 User ID:', req.user?.id);
    console.log('🏢 Workspace ID:', workspaceId);
    console.log('🗄️ Vector Storage ID:', vectorStorageId);

    if (!file) {
      console.error('❌ [UploadController] Nenhum arquivo enviado');
      throw new BadRequestException('Nenhum arquivo enviado');
    }

    console.log('📁 File Info:', {
      originalname: file.originalname,
      mimetype: file.mimetype,
      size: file.size,
      customName: body.fileName,
    });

    // Validar arquivo de conhecimento
    if (!this.uploadService.validateKnowledgeFile(file)) {
      console.error('❌ [UploadController] Arquivo de conhecimento inválido');
      throw new BadRequestException(
        'Arquivo inválido. Apenas PDF, DOC, DOCX, TXT, MD, CSV ou JSON até 50MB são permitidos.',
      );
    }

    try {
      const { fileKey, publicUrl } =
        await this.uploadService.uploadKnowledgeFile(
          file,
          workspaceId,
          vectorStorageId,
          body.fileName,
        );

      console.log(
        '✅ [UploadController] Upload de arquivo de conhecimento concluído',
      );
      console.log('🔑 File Key:', fileKey);
      console.log('🌐 URL pública:', publicUrl);

      return {
        fileKey,
        publicUrl,
        fileName: body.fileName || file.originalname,
        size: file.size,
        mimeType: file.mimetype,
        workspaceId,
        vectorStorageId,
        message: 'Arquivo de conhecimento enviado com sucesso',
      };
    } catch (error) {
      console.error(
        '❌ [UploadController] Erro no upload de conhecimento:',
        error.message,
      );
      throw new HttpException(
        `Erro no upload de conhecimento: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post('workspace/:workspaceId')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Upload de arquivo para workspace específico' })
  @ApiConsumes('multipart/form-data')
  @ApiParam({ name: 'workspaceId', description: 'ID do workspace' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
        folder: {
          type: 'string',
          description: 'Pasta de destino (opcional)',
        },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file'))
  async uploadWorkspaceFile(
    @Request() req,
    @Param('workspaceId') workspaceId: string,
    @Body() body: { folder?: string },
    @UploadedFile() file: Express.Multer.File,
  ) {
    console.log(
      '🏢 [UploadController] Upload de arquivo para workspace iniciado...',
    );
    console.log('👤 User ID:', req.user?.id);
    console.log('🏢 Workspace ID:', workspaceId);
    console.log('📁 Folder:', body.folder || 'general');

    if (!file) {
      console.error('❌ [UploadController] Nenhum arquivo enviado');
      throw new BadRequestException('Nenhum arquivo enviado');
    }

    console.log('📁 File Info:', {
      originalname: file.originalname,
      mimetype: file.mimetype,
      size: file.size,
    });

    try {
      const { fileKey, publicUrl } = await this.uploadService.uploadFile(
        file,
        body.folder || 'general',
        workspaceId,
      );

      console.log('✅ [UploadController] Upload para workspace concluído');
      console.log('🔑 File Key:', fileKey);
      console.log('🌐 URL pública:', publicUrl);

      return {
        fileKey,
        publicUrl,
        fileName: file.originalname,
        size: file.size,
        mimeType: file.mimetype,
        workspaceId,
        folder: body.folder || 'general',
        message: 'Arquivo enviado para workspace com sucesso',
      };
    } catch (error) {
      console.error(
        '❌ [UploadController] Erro no upload para workspace:',
        error.message,
      );
      throw new HttpException(
        `Erro no upload para workspace: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Delete(':fileKey')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Deletar arquivo' })
  @ApiParam({ name: 'fileKey', description: 'Chave do arquivo no bucket' })
  async deleteFile(@Param('fileKey') fileKey: string) {
    console.log('🗑️ [UploadController] Deletando arquivo:', fileKey);

    try {
      await this.uploadService.deleteFile(fileKey);

      console.log('✅ [UploadController] Arquivo deletado com sucesso');

      return {
        message: 'Arquivo deletado com sucesso',
        fileKey,
      };
    } catch (error) {
      console.error(
        '❌ [UploadController] Erro ao deletar arquivo:',
        error.message,
      );
      throw new HttpException(
        `Erro ao deletar arquivo: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('download/:fileKey')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Gerar URL de download' })
  @ApiParam({ name: 'fileKey', description: 'Chave do arquivo no bucket' })
  async generateDownloadUrl(@Param('fileKey') fileKey: string) {
    console.log('📥 [UploadController] Gerando URL de download para:', fileKey);

    try {
      const downloadUrl = await this.uploadService.generateDownloadUrl(fileKey);

      console.log('✅ [UploadController] URL de download gerada com sucesso');

      return {
        downloadUrl,
        fileKey,
        expiresIn: 3600, // 1 hora
      };
    } catch (error) {
      console.error(
        '❌ [UploadController] Erro ao gerar URL de download:',
        error.message,
      );
      throw new HttpException(
        `Erro ao gerar URL de download: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // Endpoint de teste sem autenticação
  @Post('test-upload')
  @ApiOperation({ summary: 'Teste de upload (sem autenticação)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file'))
  async testUpload(@UploadedFile() file: Express.Multer.File) {
    console.log('🧪 [UploadController] Teste de upload iniciado...');

    if (!file) {
      throw new BadRequestException('Nenhum arquivo enviado');
    }

    console.log('📁 File Info:', {
      originalname: file.originalname,
      mimetype: file.mimetype,
      size: file.size,
    });

    try {
      const { fileKey, publicUrl } = await this.uploadService.uploadFile(
        file,
        'test',
      );

      console.log('✅ [UploadController] Teste de upload concluído');
      console.log('🔑 File Key:', fileKey);
      console.log('🌐 URL pública:', publicUrl);

      return {
        fileKey,
        publicUrl,
        message: 'Teste de upload realizado com sucesso',
      };
    } catch (error) {
      console.error(
        '❌ [UploadController] Erro no teste de upload:',
        error.message,
      );
      throw new HttpException(
        `Erro no teste de upload: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
