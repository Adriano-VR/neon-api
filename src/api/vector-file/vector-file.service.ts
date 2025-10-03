import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { VectorFile } from 'prisma/types';
import { PrismaService } from 'src/prisma/prisma.service';
import { QueryParserService } from 'src/query-parser/query-parser.service';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { ModelQuery } from 'src/types/infTypes';
import { CreateVectorFileDto } from './dto/create-vector-file';
import { UpdateVectorFileType } from './dto/update-vector-file';

@Injectable()
export class VectorFileService {
  constructor(
    private readonly vectorFileRepository: GenericRepositoryMethod<VectorFile>,
    private readonly queryParserService: QueryParserService,
    private readonly prisma: PrismaService,
  ) {}

  async create(
    createVectorFileDto: CreateVectorFileDto,
    currentUserId: string,
  ): Promise<VectorFile> {
    console.log('🚀 VectorFileService - Iniciando criação de VectorFile');
    console.log('📋 VectorFileService - Dados recebidos:', createVectorFileDto);
    console.log('👤 VectorFileService - User ID:', currentUserId);

    // Verificar se o VectorStorage existe e se o usuário tem acesso
    const vectorStorage = await this.prisma.storage.findUnique({
      where: { id: createVectorFileDto.storageId },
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

    if (!vectorStorage) {
      console.log(
        '❌ VectorFileService - VectorStorage não encontrado:',
        createVectorFileDto.storageId,
      );
      throw new NotFoundException('VectorStorage não encontrado');
    }

    if (vectorStorage.workspace.members.length === 0) {
      console.log('❌ VectorFileService - Usuário não é membro do workspace');
      throw new NotFoundException(
        'Usuário não pertence ao workspace do Storage',
      );
    }

    // Verificar se já existe um arquivo com o mesmo nome no Storage e gerar nome único
    let finalName = createVectorFileDto.name;
    let counter = 1;

    while (true) {
      const existingVectorFile = await this.prisma.vectorFile.findFirst({
        where: {
          name: finalName,
          storageId: createVectorFileDto.storageId,
        },
      });

      if (!existingVectorFile) {
        break; // Nome único encontrado
      }

      // Gerar nome único com sufixo numérico
      const nameWithoutExtension = createVectorFileDto.name.replace(
        /\.[^/.]+$/,
        '',
      );
      const extension = createVectorFileDto.name.match(/\.[^/.]+$/)?.[0] || '';
      finalName = `${nameWithoutExtension} (${counter})${extension}`;
      counter++;

      console.log('🔄 VectorFileService - Gerando nome único:', finalName);
    }

    if (finalName !== createVectorFileDto.name) {
      console.log('✅ VectorFileService - Nome único gerado:', finalName);
    }

    console.log('✅ VectorFileService - Criando VectorFile no repositório');

    // Calcular size com fallback para conteúdo vazio
    const content = '';
    const calculatedSize = Buffer.from(content, 'utf8').length;

    const vectorFileData = {
      name: createVectorFileDto.name,
      url: createVectorFileDto.url,
      usage: createVectorFileDto.usage,
      size: calculatedSize, // Adicionar campo size obrigatório
      embedding: new Array(1024).fill(0),
      storage: {
        connect: { id: createVectorFileDto.storageId },
      },
      meta_data: {},
      content: content,
    };

    console.log('📦 VectorFileService - Dados para criação:', vectorFileData);

    try {
      const result =
        await this.vectorFileRepository.createVectorFile(vectorFileData);
      console.log(
        '✅ VectorFileService - VectorFile criado com sucesso:',
        result.id,
      );
      return result;
    } catch (error) {
      console.error('❌ VectorFileService - Erro no repositório:', error);
      throw error;
    }
  }

  async findAll(
    query: ModelQuery<'VectorFile'>,
  ): Promise<VectorFile[] | { data: VectorFile[]; count: number }> {
    const parsedQuery = this.queryParserService.parseQuery(query);
    return this.vectorFileRepository.findWithQuery(parsedQuery);
  }

  async findOne(id: string): Promise<VectorFile> {
    const vectorFile = await this.vectorFileRepository.findById(id);
    if (!vectorFile) {
      throw new NotFoundException(`VectorFile com ID ${id} não encontrado`);
    }
    return vectorFile;
  }

  async findByStoreId(
    storeId: string,
    currentUserId: string,
  ): Promise<VectorFile[]> {
    console.log(
      '🔍 VectorFileService - Buscando arquivos por Storage:',
      storeId,
    );

    // Verificar se o usuário tem acesso ao Storage
    const vectorStorage = await this.prisma.storage.findUnique({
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

    if (!vectorStorage) {
      throw new NotFoundException('VectorStorage não encontrado');
    }

    if (vectorStorage.workspace.members.length === 0) {
      throw new NotFoundException(
        'Usuário não pertence ao workspace do VectorStorage',
      );
    }

    return await this.prisma.vectorFile.findMany({
      where: { storageId: storeId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async update(
    id: string,
    updateVectorFileDto: UpdateVectorFileType,
  ): Promise<VectorFile> {
    // Verificar se o VectorFile existe
    const existingVectorFile = await this.findOne(id);

    // Se o nome foi alterado, verificar se não existe outro com o mesmo nome no VectorStorage
    if (
      updateVectorFileDto.name &&
      updateVectorFileDto.name !== existingVectorFile.name
    ) {
      const duplicateVectorFile = await this.prisma.vectorFile.findFirst({
        where: {
          name: updateVectorFileDto.name,
          storageId: existingVectorFile.storageId,
          NOT: { id: id },
        },
      });

      if (duplicateVectorFile) {
        throw new ConflictException(
          'Já existe um arquivo com este nome neste VectorStorage',
        );
      }
    }

    // Se o storeId foi alterado, verificar se o novo VectorStorage existe
    if (
      updateVectorFileDto.storageId &&
      updateVectorFileDto.storageId !== existingVectorFile.storageId
    ) {
      const newVectorStorage = await this.prisma.storage.findUnique({
        where: { id: updateVectorFileDto.storageId },
      });

      if (!newVectorStorage) {
        throw new NotFoundException('Novo VectorStorage não encontrado');
      }
    }

    return this.vectorFileRepository.update(id, updateVectorFileDto);
  }

  async remove(id: string): Promise<VectorFile> {
    // Verificar se o VectorFile existe
    await this.findOne(id);
    return this.vectorFileRepository.hardDelete(id);
  }

  async hardDelete(id: string): Promise<VectorFile> {
    // Verificar se o VectorFile existe
    await this.findOne(id);
    return this.vectorFileRepository.delete(id);
  }

  async count(query?: ModelQuery<'VectorFile'>): Promise<number> {
    const parsedQuery = this.queryParserService.parseQuery(query);

    console.log(query, 'ORIGINAL QUERY - COUNT - VECTOR_FILE');
    console.log(parsedQuery, 'PARSED QUERY - COUNT - VECTOR_FILE');
    return this.vectorFileRepository.count(parsedQuery);
  }

  async exists(where: any): Promise<boolean> {
    return this.vectorFileRepository.exists(where);
  }
}
