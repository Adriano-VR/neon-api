import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { File } from 'prisma/types';
import { PrismaService } from 'src/prisma/prisma.service';
import { QueryParserService } from 'src/query-parser/query-parser.service';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { ModelQuery } from 'src/types/infTypes';
import { CreateFileDto } from './dto/create-file';
import { UpdateFileType } from './dto/update-file';

@Injectable()
export class FileService {
  constructor(
    private readonly fileRepository: GenericRepositoryMethod<File>,
    private readonly queryParserService: QueryParserService,
    private readonly prisma: PrismaService,
  ) {}

  async create(
    createFileDto: CreateFileDto,
    currentUserId: string,
  ): Promise<File> {
    console.log('🚀 FileService - Iniciando criação de File');
    console.log('📋 FileService - Dados recebidos:', createFileDto);
    console.log('👤 FileService - User ID:', currentUserId);

    // Verificar se o Storage existe e se o usuário tem acesso
    const storage = await this.prisma.storage.findUnique({
      where: { id: createFileDto.storageId },
      include: {
        workspace: {
          include: {
            members: {
              where: { profileId: currentUserId },
              select: { id: true },
            },
          },
        },
      },
    });

    if (!storage) {
      console.log(
        '❌ FileService - Storage não encontrado:',
        createFileDto.storageId,
      );
      throw new NotFoundException('Storage não encontrado');
    }

    if (storage.workspace.members.length === 0) {
      console.log('❌ FileService - Usuário não é membro do workspace');
      throw new NotFoundException(
        'Usuário não pertence ao workspace do Storage',
      );
    }

    // Verificar se já existe um arquivo com o mesmo nome no Storage e gerar nome único
    let finalName = createFileDto.name;
    let counter = 1;

    while (true) {
      const existingFile = await this.prisma.file.findFirst({
        where: {
          name: finalName,
          storageId: createFileDto.storageId,
        },
      });

      if (!existingFile) {
        break; // Nome único encontrado
      }

      // Gerar nome único com sufixo numérico
      const nameWithoutExtension = createFileDto.name.replace(/\.[^/.]+$/, '');
      const extension = createFileDto.name.match(/\.[^/.]+$/)?.[0] || '';
      finalName = `${nameWithoutExtension} (${counter})${extension}`;
      counter++;

      console.log('🔄 FileService - Gerando nome único:', finalName);
    }

    if (finalName !== createFileDto.name) {
      console.log('✅ FileService - Nome único gerado:', finalName);
      createFileDto.name = finalName; // Atualizar o nome no DTO
    }

    console.log('✅ FileService - Criando File no repositório');

    const fileData = {
      ...createFileDto,
    };

    console.log('📦 FileService - Dados para criação:', fileData);

    try {
      const result = await this.fileRepository.create(fileData);
      console.log('✅ FileService - File criado com sucesso:', result.id);
      return result;
    } catch (error) {
      console.error('❌ FileService - Erro no repositório:', error);
      throw error;
    }
  }

  async findAll(
    query: ModelQuery<'File'>,
  ): Promise<File[] | { data: File[]; count: number }> {
    const parsedQuery = this.queryParserService.parseQuery(query);
    return this.fileRepository.findWithQuery(parsedQuery);
  }

  async findOne(id: string): Promise<File> {
    const file = await this.fileRepository.findById(id);
    if (!file) {
      throw new NotFoundException(`File com ID ${id} não encontrado`);
    }
    return file;
  }

  async findByStoreId(storeId: string, currentUserId: string): Promise<File[]> {
    console.log('🔍 FileService - Buscando arquivos por Storage:', storeId);

    // Verificar se o usuário tem acesso ao Storage
    const storage = await this.prisma.storage.findUnique({
      where: { id: storeId },
      include: {
        workspace: {
          include: {
            members: {
              where: { profileId: currentUserId },
              select: { id: true },
            },
          },
        },
      },
    });

    if (!storage) {
      console.log('❌ FileService - Storage não encontrado:', storeId);
      throw new NotFoundException('Storage não encontrado');
    }

    if (storage.workspace.members.length === 0) {
      console.log('❌ FileService - Usuário não é membro do workspace');
      throw new NotFoundException(
        'Usuário não pertence ao workspace do Storage',
      );
    }

    // Buscar arquivos do Storage
    const files = await this.prisma.file.findMany({
      where: { storageId: storeId },
      include: {
        chunks: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    console.log(`✅ FileService - ${files.length} arquivos encontrados`);
    return files;
  }

  async update(id: string, updateFileDto: UpdateFileType): Promise<File> {
    // Verificar se o File existe
    const existingFile = await this.findOne(id);

    // Se o nome foi alterado, verificar se não existe outro com o mesmo nome no Storage
    if (updateFileDto.name && updateFileDto.name !== existingFile.name) {
      const duplicateFile = await this.prisma.file.findFirst({
        where: {
          name: updateFileDto.name,
          storageId: existingFile.storageId,
          NOT: { id },
        },
      });

      if (duplicateFile) {
        throw new ConflictException(
          'Já existe um arquivo com este nome neste Storage',
        );
      }
    }

    return this.fileRepository.update(id, updateFileDto);
  }

  async remove(id: string): Promise<File> {
    // Verificar se o File existe
    await this.findOne(id);
    return this.fileRepository.hardDelete(id);
  }

  async hardDelete(id: string): Promise<File> {
    // Verificar se o File existe
    await this.findOne(id);
    return this.fileRepository.delete(id);
  }

  async count(query?: ModelQuery<'File'>): Promise<number> {
    const parsedQuery = this.queryParserService.parseQuery(query);
    return this.fileRepository.count(parsedQuery);
  }

  async exists(where: any): Promise<boolean> {
    return this.fileRepository.exists(where);
  }
}
