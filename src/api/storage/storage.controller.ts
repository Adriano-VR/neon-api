import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from 'src/auth/jwt.auth.guard';
import { ModelQuery } from 'src/types/infTypes';
import { z, ZodError } from 'zod';
import { UploadService } from '../../common/services/upload.service';
import { CreateFileSchema } from '../file/dto/create-file';
import { FileService } from '../file/file.service';
import { CreateVectorFileSchema } from '../vector-file/dto/create-vector-file';
import { VectorFileService } from '../vector-file/vector-file.service';
import { CreateStorageSchema } from './dto/create-storage';
import { StorageIdSchema, StorageIdType } from './dto/params-storage';
import { UpdateStorageSchema, UpdateStorageType } from './dto/update-storage';
import { StorageService } from './storage.service';

/**
 * Schema para validação de upload de arquivo
 */
const FileUploadSchema = z.object({
  name: z
    .string()
    .min(1, 'Nome é obrigatório')
    .max(255, 'Nome deve ter no máximo 255 caracteres')
    .trim(),
});

/**
 * Controller para gerenciamento de Storage
 * Implementa validação Zod em todos os endpoints
 */
@Controller('storages')
@UseGuards(JwtAuthGuard)
export class StorageController {
  constructor(
    private readonly storageService: StorageService,
    private readonly vectorFileService: VectorFileService,
    private readonly fileService: FileService,
    private readonly uploadService: UploadService,
  ) { }

  /**
   * Método helper para tratar erros de validação Zod
   * Implementa o princípio DRY (Don't Repeat Yourself)
   */
  private handleValidationError(error: any): never {
    if (error instanceof ZodError) {
      throw new BadRequestException({
        message: 'Dados de entrada inválidos',
        errors: error.errors.map((err) => ({
          field: err.path.join('.'),
          message: err.message,
        })),
      });
    }
    throw error;
  }

  /**
   * POST /storages
   * Criar um novo Storage com validação Zod
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() body: any, @Req() req: any) {
    try {
      console.log(
        '🚀 StorageController - Recebendo requisição para criar Storage',
      );
      console.log('📋 StorageController - Body recebido:', body);
      console.log('👤 StorageController - Request user:', req?.user);

      const validatedData = CreateStorageSchema.parse(body);
      console.log('✅ StorageController - Dados validados:', validatedData);

      const userId = req?.user?.sub;
      console.log('👤 StorageController - User ID extraído:', userId);

      if (!userId) {
        console.error(
          '❌ StorageController - User ID não encontrado na requisição',
        );
        throw new BadRequestException('User ID não encontrado');
      }

      console.log('🚀 StorageController - Chamando service para criar Storage');
      const result = await this.storageService.create(validatedData, userId);
      console.log(
        '✅ StorageController - Storage criado com sucesso:',
        result.id,
      );

      return result;
    } catch (error) {
      console.error('❌ StorageController - Erro ao criar Storage:', error);
      if (error instanceof ZodError) {
        throw new BadRequestException({
          message: 'Dados de entrada inválidos',
          errors: error.errors.map((err) => ({
            field: err.path.join('.'),
            message: err.message,
          })),
        });
      }
      throw error;
    }
  }

  /**
   * GET /storages
   * Listar todos os Storages com filtros opcionais
   */
  @Get()
  async findAll(@Query() query: ModelQuery<'Storage'>) {
    return this.storageService.findAll(query);
  }

  /**
   * GET /storages/count
   * Contar total de Storages
   */
  @Get('count')
  async count(@Query() query: ModelQuery<'Storage'>) {
    return { count: await this.storageService.count(query) };
  }

  /**
   * GET /storages/:id
   * Buscar Storage por ID com validação Zod
   */
  @Get(':id')
  async findOne(@Param() params: any) {
    try {
      const validatedParams = StorageIdSchema.parse(params);
      return this.storageService.findOne(validatedParams.id);
    } catch (error) {
      this.handleValidationError(error);
    }
  }

  /**
   * PATCH /storages/:id
   * Atualizar Storage com validação Zod
   */
  @Patch(':id')
  async update(
    @Param() params: StorageIdType,
    @Body() body: UpdateStorageType,
  ) {
    console.log(
      '🚀 StorageController - Recebendo requisição para atualizar Storage',
      params.id,
      body,
    );
    console.log('🔍 Tipo do body:', typeof body);
    console.log('🔍 Keys do body:', Object.keys(body));

    try {
      const validatedParams = StorageIdSchema.parse(params);

      // Debug: Testar validação passo a passo
      console.log('🔍 Antes da validação UpdateStorageSchema');
      const validationResult = UpdateStorageSchema.safeParse(body);

      if (!validationResult.success) {
        console.log('❌ Erro na validação:', validationResult.error.errors);
        throw validationResult.error;
      }

      const validatedData = validationResult.data;
      console.log('✅ Validação bem-sucedida. ValidatedData:', validatedData);
      console.log('🔍 Keys do validatedData:', Object.keys(validatedData));

      return this.storageService.update(validatedParams.id, validatedData);
    } catch (error) {
      console.log('🚨 Erro capturado:', error);
      this.handleValidationError(error);
    }
  }

  /**
   * DELETE /storages/:id
   * Remover Storage (soft delete) com validação Zod
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param() params: any) {
    try {
      const validatedParams = StorageIdSchema.parse(params);
      await this.storageService.remove(validatedParams.id);
      return { message: 'Storage removido com sucesso' };
    } catch (error) {
      this.handleValidationError(error);
    }
  }

  /**
   * DELETE /storages/:id/hard
   * Remover Storage permanentemente (hard delete) com validação Zod
   */
  @Delete(':id/hard')
  @HttpCode(HttpStatus.NO_CONTENT)
  async hardDelete(@Param() params: any) {
    try {
      const validatedParams = StorageIdSchema.parse(params);
      await this.storageService.hardDelete(validatedParams.id);
      return { message: 'Storage removido permanentemente' };
    } catch (error) {
      this.handleValidationError(error);
    }
  }

  /**
   * POST /storages/:id/files
   * Criar um novo VectorFile dentro de um Storage específico
   * Suporta upload de arquivo via multipart/form-data
   */
  @Post(':id/files')
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(FileInterceptor('file'))
  async createFile(
    @Param() params: any,
    @Body() body: any,
    @UploadedFile() file: Express.Multer.File,
    @Req() req: any,
  ) {
    try {
      console.log(
        '🚀 StorageController - Recebendo requisição para upload de arquivo',
      );
      console.log('📋 StorageController - Params:', params);
      console.log('📋 StorageController - Body recebido:', body);
      console.log('📁 StorageController - Arquivo recebido:', {
        originalname: file?.originalname,
        mimetype: file?.mimetype,
        size: file?.size,
      });

      // Validar se o arquivo foi enviado
      if (!file) {
        throw new BadRequestException('Arquivo não foi enviado');
      }

      // Validar o ID do Storage
      const validatedParams = StorageIdSchema.parse(params);
      const storageId = validatedParams.id;

      // Validar os dados do formulário
      const validatedFormData = FileUploadSchema.parse(body);

      const userId = req?.user?.sub;
      console.log('👤 StorageController - User ID extraído:', userId);

      if (!userId) {
        console.error(
          '❌ StorageController - User ID não encontrado na requisição',
        );
        throw new BadRequestException('User ID não encontrado');
      }

      // Buscar o Storage para obter o workspaceId
      const storage = await this.storageService.findOne(storageId);
      if (!storage) {
        throw new BadRequestException('Storage não encontrado');
      }

      // Tentar fazer upload para Digital Ocean Spaces, mas com fallback
      let fileKey, publicUrl;

      try {
        console.log(
          '🚀 StorageController - Tentando upload para Digital Ocean Spaces...',
        );

        const uploadResult = await this.uploadService.uploadKnowledgeFile(
          file,
          storage.workspaceId,
          storageId,
          validatedFormData.name || file.originalname,
        );

        fileKey = uploadResult.fileKey;
        publicUrl = uploadResult.publicUrl;

        console.log(
          '✅ StorageController - Upload para Digital Ocean Spaces concluído:',
          { fileKey, publicUrl },
        );
      } catch (uploadError) {
        console.warn(
          '⚠️ StorageController - Erro no upload para Digital Ocean Spaces, usando fallback:',
          uploadError.message,
        );

        // Fallback: salvar localmente
        fileKey = `uploads/${storageId}/${Date.now()}-${file.originalname}`;
        publicUrl = null; // Sem URL pública no fallback

        console.log('📁 StorageController - Usando fallback local:', fileKey);
      }

      // Preparar dados para criação do VectorFile

      const vectorFileData = {
        name: validatedFormData.name || file.originalname,
        url: publicUrl,
        usage: {
          size: file.size,
        },
        size: file.size,
        storageId: storageId,
      };

      // Validar os dados finais do arquivo
      const validatedData = CreateVectorFileSchema.parse(vectorFileData);
      console.log('✅ StorageController - Dados validados:', validatedData);

      console.log(
        '🚀 StorageController - Chamando VectorFileService para criar arquivo',
      );
      const result = await this.vectorFileService.create(validatedData, userId);
      console.log(
        '✅ StorageController - VectorFile criado com sucesso:',
        result.id,
      );

      return result;
    } catch (error) {
      console.error('❌ StorageController - Erro ao criar VectorFile:', error);
      this.handleValidationError(error);
    }
  }

  /**
   * POST /storages/:id/regular-files
   * Criar um novo File (não vetorizado) dentro de um Storage específico
   * Suporta upload de arquivo via multipart/form-data
   */
  @Post(':id/regular-files')
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(FileInterceptor('file'))
  async createRegularFile(
    @Param() params: any,
    @Body() body: any,
    @UploadedFile() file: Express.Multer.File,
    @Req() req: any,
  ) {
    try {
      console.log(
        '🚀 StorageController - Recebendo requisição para upload de arquivo regular',
      );
      console.log('📋 StorageController - Params:', params);
      console.log('📋 StorageController - Body recebido:', body);
      console.log('📁 StorageController - Arquivo recebido:', {
        originalname: file?.originalname,
        mimetype: file?.mimetype,
        size: file?.size,
        storageId: body?.storageId,
        agentId: body?.agentId,
        uploadToAgno: body?.uploadToAgno,
        uploadToVoltagent: body?.uploadToVoltagent,
      });

      // Validar se o arquivo foi enviado
      if (!file) {
        throw new BadRequestException('Arquivo não foi enviado');
      }

      // Validar o ID do Storage
      const validatedParams = StorageIdSchema.parse(params);
      const storageId = validatedParams.id;

      // Validar os dados do formulário
      const validatedFormData = FileUploadSchema.parse(body);

      const userId = req?.user?.sub;
      console.log('👤 StorageController - User ID extraído:', userId);

      if (!userId) {
        console.error(
          '❌ StorageController - User ID não encontrado na requisição',
        );
        throw new BadRequestException('User ID não encontrado');
      }

      // Buscar o Storage para obter o workspaceId
      const storage = await this.storageService.findOne(storageId);
      if (!storage) {
        throw new BadRequestException('Storage não encontrado');
      }

      // Tentar fazer upload para Digital Ocean Spaces, mas com fallback
      let fileKey, publicUrl;

      try {
        console.log(
          '🚀 StorageController - Tentando upload para Digital Ocean Spaces...',
        );

        const uploadResult = await this.uploadService.uploadKnowledgeFile(
          file,
          storage.workspaceId,
          storageId,
          validatedFormData.name || file.originalname,
        );

        fileKey = uploadResult.fileKey;
        publicUrl = uploadResult.publicUrl;

        console.log(
          '✅ StorageController - Upload para Digital Ocean Spaces concluído:',
          { fileKey, publicUrl },
        );
      } catch (uploadError) {
        console.warn(
          '⚠️ StorageController - Erro no upload para Digital Ocean Spaces, usando fallback:',
          uploadError.message,
        );

        // Fallback: salvar localmente
        fileKey = `uploads/${storageId}/${Date.now()}-${file.originalname}`;
        publicUrl = null; // Sem URL pública no fallback

        console.log('📁 StorageController - Usando fallback local:', fileKey);
      }

      // Preparar dados para criação do File
      const fileData = {
        name: validatedFormData.name || file.originalname,
        url: publicUrl || fileKey, // Usar URL pública ou caminho local
        size: file.size,
        storageId: storageId,
      };

      // Validar os dados finais do arquivo
      const validatedData = CreateFileSchema.parse(fileData);
      console.log('✅ StorageController - Dados validados:', validatedData);

      console.log(
        '🚀 StorageController - Chamando FileService para criar arquivo',
      );
      const result = await this.fileService.create(validatedData, userId);
      console.log('✅ StorageController - File criado com sucesso:', result.id);

      const uploadToAgno = async () => {
        const response = await fetch(
          `http://localhost:8002/api/v1/agents/${body.agentId}/knowledge-base`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              vector_store: {
                files: [
                  {
                    id: result.id,
                    name: file.originalname,
                    url: publicUrl,
                    storageId: storageId,
                    agentId: body.agentId,
                  },
                ],
              },
            }),
          },
        );
      };

      const uploadToVoltagent = async () => {
        console.log(publicUrl, 'publicUrl to sent to voltagent');
        console.log(result, 'result to sent to voltagent');
        const response = await fetch(
          `${process.env.AGENTVOLT_BASE_URL}/api/${body.agentId}/embeddings`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              vector_store: {
                files: [
                  {
                    id: result.id,
                    name: file.originalname,
                    url: publicUrl,
                    storageId: storageId,
                    agentId: body.agentId,
                  },
                ],
              },
            }),
          },
        );

        const res = await response.json();
        console.log(res, 'response from voltagent');
      };

      if (body.uploadToAgno) {
        uploadToAgno();
      }

      if (body.uploadToVoltagent) {
        uploadToVoltagent();
      }

      return result;
    } catch (error) {
      console.error('❌ StorageController - Erro ao criar File:', error);
      this.handleValidationError(error);
    }
  }

  /**
   * GET /storages/:id/files
   * Listar todos os VectorFiles de um Storage específico
   */
  @Get(':id/files')
  async getFiles(@Param() params: any, @Req() req: any) {
    try {
      console.log('🚀 StorageController - Listando arquivos do Storage');

      // Validar o ID do Storage
      const validatedParams = StorageIdSchema.parse(params);
      const storageId = validatedParams.id;

      const userId = req?.user?.sub;
      if (!userId) {
        throw new BadRequestException('User ID não encontrado');
      }

      console.log(
        '🚀 StorageController - Chamando VectorFileService para buscar arquivos',
      );
      const result = await this.vectorFileService.findByStoreId(
        storageId,
        userId,
      );
      console.log(
        `✅ StorageController - ${result.length} arquivos encontrados`,
      );

      return result;
    } catch (error) {
      console.error('❌ StorageController - Erro ao listar arquivos:', error);
      this.handleValidationError(error);
    }
  }

  /**
   * GET /storages/:id/regular-files
   * Listar todos os Files (não vetorizados) de um Storage específico
   */
  @Get(':id/regular-files')
  async getRegularFiles(@Param() params: any, @Req() req: any) {
    try {
      console.log(
        '🚀 StorageController - Listando arquivos regulares do Storage',
      );

      // Validar o ID do Storage
      const validatedParams = StorageIdSchema.parse(params);
      const storageId = validatedParams.id;

      const userId = req?.user?.sub;
      if (!userId) {
        throw new BadRequestException('User ID não encontrado');
      }

      console.log(
        '🚀 StorageController - Chamando FileService para buscar arquivos regulares',
      );
      const result = await this.fileService.findByStoreId(storageId, userId);
      console.log(
        `✅ StorageController - ${result.length} arquivos regulares encontrados`,
      );

      return result;
    } catch (error) {
      console.error(
        '❌ StorageController - Erro ao listar arquivos regulares:',
        error,
      );
      this.handleValidationError(error);
    }
  }
}
