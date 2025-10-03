import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { File } from 'prisma/types';
import { JwtAuthGuard } from 'src/auth/jwt.auth.guard';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { ModelQuery } from 'src/types/infTypes';
import { ZodError } from 'zod';
import { CreateFileDto } from './dto/create-file';
import { FileIdDto, FileIdSchema } from './dto/params-file';
import { UpdateFileType } from './dto/update-file';
import { FileService } from './file.service';

@Controller('files')
@UseGuards(JwtAuthGuard)
export class FileController {
  constructor(private readonly fileService: FileService) {}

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

  @Post()
  async create(
    @Body() createFileDto: CreateFileDto,
    @CurrentUser('sub') currentUserId: string,
  ): Promise<File> {
    console.log('🚀 FileController - Iniciando criação de File');
    console.log('📋 FileController - Dados recebidos:', createFileDto);
    console.log('👤 FileController - User ID:', currentUserId);

    return this.fileService.create(createFileDto, currentUserId);
  }

  @Get()
  async findAll(
    @Query() query: ModelQuery<'File'>,
  ): Promise<File[] | { data: File[]; count: number }> {
    console.log('🔍 FileController - Buscando todos os Files');
    return this.fileService.findAll(query);
  }

  @Get('storage/:storeId')
  async findByStoreId(
    @Param('storeId') storeId: string,
    @CurrentUser('sub') currentUserId: string,
  ): Promise<File[]> {
    console.log('🔍 FileController - Buscando Files por Storage:', storeId);
    return this.fileService.findByStoreId(storeId, currentUserId);
  }

  @Get(':id')
  async findOne(@Param() params: FileIdDto): Promise<File> {
    console.log('🔍 FileController - Buscando File por ID:', params.id);
    return this.fileService.findOne(params.id);
  }

  @Put(':id')
  async update(
    @Param() params: FileIdDto,
    @Body() updateFileDto: UpdateFileType,
  ): Promise<File> {
    console.log('🔄 FileController - Atualizando File:', params.id);
    return this.fileService.update(params.id, updateFileDto);
  }

  @Delete(':id')
  async remove(@Param() params: any): Promise<File> {
    try {
      const validatedParams = FileIdSchema.parse(params);
      const res = await this.fileService.remove(validatedParams.id);
      return res;
    } catch (error) {
      this.handleValidationError(error);
    }

    console.log('🗑️ FileController - Removendo File:', params);
    return this.fileService.remove(params.id);
  }

  @Delete(':id/hard')
  async hardDelete(@Param() params: FileIdDto): Promise<File> {
    console.log('💀 FileController - Hard delete File:', params.id);
    return this.fileService.hardDelete(params.id);
  }

  @Get('count')
  async count(@Query() query: ModelQuery<'File'>): Promise<{ count: number }> {
    console.log('📊 FileController - Contando Files');
    const count = await this.fileService.count(query);
    return { count };
  }
}
