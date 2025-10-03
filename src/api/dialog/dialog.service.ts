import { Injectable, NotFoundException } from '@nestjs/common';
import { Dialog } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import { QueryParserService } from 'src/query-parser/query-parser.service';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { ModelQuery } from 'src/types/infTypes';
import { CreateDialogDto } from './dto/create-dialog';
import { UpdateDialogDto } from './dto/update-dialog';

@Injectable()
export class DialogService {
  constructor(
    private readonly dialogRepository: GenericRepositoryMethod<Dialog>,
    private readonly queryParserService: QueryParserService,
    private readonly prisma: PrismaService,
  ) { }

  async create(createDialogDto: CreateDialogDto): Promise<Dialog> {
    console.log('🚀 DialogService - Iniciando criação de dialog');
    console.log('📋 DialogService - Dados recebidos:', createDialogDto);

    // Verificar se o thread existe (se fornecido)
    if (createDialogDto.threadId) {
      const threadExists = await this.prisma.thread.findUnique({
        where: { id: createDialogDto.threadId },
        select: { id: true },
      });

      if (!threadExists) {
        console.log(
          '❌ DialogService - Thread não encontrada:',
          createDialogDto.threadId,
        );
        throw new NotFoundException('Thread informada não existe');
      }
    }

    console.log('✅ DialogService - Criando dialog no repositório');

    // Função auxiliar para serializar objetos complexos e remover funções
    const sanitizeForPrisma = (obj: any): any => {
      if (obj === null || obj === undefined) {
        return obj;
      }

      if (typeof obj === 'function') {
        return undefined; // Remove funções
      }

      if (obj instanceof Date) {
        return obj;
      }

      if (Array.isArray(obj)) {
        return obj.map((item) => sanitizeForPrisma(item));
      }

      if (typeof obj === 'object') {
        // Verificar se é um objeto Long/BigInt com propriedades low/high
        if (
          obj.hasOwnProperty('low') &&
          obj.hasOwnProperty('high') &&
          obj.hasOwnProperty('unsigned')
        ) {
          // Converter Long para número normal ou timestamp
          const timestamp = obj.low + obj.high * 0x100000000;
          return timestamp;
        }

        const sanitized: any = {};
        for (const [key, value] of Object.entries(obj)) {
          const sanitizedValue = sanitizeForPrisma(value);
          if (sanitizedValue !== undefined) {
            sanitized[key] = sanitizedValue;
          }
        }
        return sanitized;
      }

      return obj;
    };

    // Sanitizar os dados antes de enviar para o Prisma
    const sanitizedData = sanitizeForPrisma(createDialogDto);

    const dialogData = {
      ...sanitizedData,
      timestamp: createDialogDto.timestamp
        ? new Date(createDialogDto.timestamp)
        : new Date(),
    };

    console.log(
      '📦 DialogService - Dados sanitizados para criação:',
      dialogData,
    );

    try {
      // Usar Prisma diretamente
      const result = await this.prisma.dialog.create({
        data: dialogData,
      });
      console.log('✅ DialogService - Dialog criado com sucesso:', result.id);
      return result;
    } catch (error) {
      console.error('❌ DialogService - Erro no repositório:', error);
      throw error;
    }
  }

  async findAll(
    query: ModelQuery<'Dialog'>,
  ): Promise<Dialog[] | { data: Dialog[]; count: number }> {
    const parsedQuery = this.queryParserService.parseQuery(query);
    return this.dialogRepository.findWithQuery(parsedQuery);
  }

  async findOne(id: string): Promise<Dialog> {
    const dialog = await this.dialogRepository.findById(id);
    if (!dialog) {
      throw new NotFoundException(`Dialog com ID ${id} não encontrado`);
    }
    return dialog;
  }

  async findByUuid(uuid: string): Promise<Dialog> {
    const dialog = await this.dialogRepository.findOne({ where: { uuid } });
    if (!dialog) {
      throw new NotFoundException(`Dialog com UUID ${uuid} não encontrado`);
    }
    return dialog;
  }

  async update(id: string, updateDialogDto: UpdateDialogDto): Promise<Dialog> {
    // Verificar se o dialog existe
    await this.findOne(id);

    // Se o threadId foi alterado, verificar se o novo thread existe
    if (updateDialogDto.threadId) {
      const threadExists = await this.prisma.thread.findUnique({
        where: { id: updateDialogDto.threadId },
        select: { id: true },
      });

      if (!threadExists) {
        throw new NotFoundException('Thread informada não existe');
      }
    }

    // Se o credentialId foi alterado, verificar se a nova credential existe
    if (updateDialogDto.credentialId) {
      const credentialExists = await this.prisma.credential.findUnique({
        where: { id: updateDialogDto.credentialId },
        select: { id: true },
      });

      if (!credentialExists) {
        throw new NotFoundException('Credential informada não existe');
      }
    }

    // Converter timestamp para Date se fornecido
    const updateData = {
      ...updateDialogDto,
      timestamp: updateDialogDto.timestamp
        ? new Date(updateDialogDto.timestamp)
        : undefined,
    };

    return this.dialogRepository.update(id, updateData);
  }

  async remove(id: string): Promise<Dialog> {
    // Verificar se o dialog existe
    await this.findOne(id);
    return this.dialogRepository.hardDelete(id);
  }

  async hardDelete(id: string): Promise<Dialog> {
    // Verificar se o dialog existe
    await this.findOne(id);
    return this.dialogRepository.delete(id);
  }

  async count(query?: ModelQuery<'Dialog'>): Promise<number> {
    const parsedQuery = this.queryParserService.parseQuery(query);

    console.log(query, 'ORIGINAL QUERY - COUNT - DIALOG');
    console.log(parsedQuery, 'PARSED QUERY - COUNT - DIALOG');
    return this.dialogRepository.count(parsedQuery);
  }

  async exists(where: any): Promise<boolean> {
    return this.dialogRepository.exists(where);
  }

  async findByThreadId(threadId: string): Promise<Dialog[]> {
    return this.prisma.dialog.findMany({
      where: {
        threadId,
      },
    });
  }
}
