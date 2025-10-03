import { Injectable, NotFoundException } from '@nestjs/common';
import { Contact } from 'prisma/types';
import { PrismaService } from 'src/prisma/prisma.service';
import { QueryParserService } from 'src/query-parser/query-parser.service';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { ModelQuery } from 'src/types/infTypes';
import { CreateContactDto } from './dto/create-contact';
import { UpdateContactDto } from './dto/update-contact';

@Injectable()
export class ContactService {
  constructor(
    private readonly contactRepository: GenericRepositoryMethod<Contact>,
    private readonly queryParserService: QueryParserService,
    private readonly prisma: PrismaService,
  ) { }

  async create(createContactDto: CreateContactDto): Promise<Contact> {
    console.log(
      '🚀 ContactService - Iniciando criação do contato:',
      createContactDto.name,
    );

    try {
      // Mapear apenas os campos que existem no schema Contact do Prisma
      const { workspaceId, name, email, phone, photoUrl } = createContactDto;
      const mappedDto = {
        name,
        workspaceId,
        ...(email && { email }),
        ...(phone && { phone }),
        ...(photoUrl && { photoUrl }),
      };

      console.log('🔧 ContactService - Dados mapeados para Prisma:', mappedDto);

      const contact = await this.contactRepository.create(mappedDto);
      console.log(
        '✅ ContactService - Contato criado com sucesso:',
        contact.id,
      );
      return contact;
    } catch (error) {
      console.error('❌ ContactService - Erro ao criar contato:', error);
      throw error;
    }
  }

  async findAll(
    query: ModelQuery<'Contact'>,
  ): Promise<Contact[] | { data: Contact[]; count: number }> {
    console.log('📋 ContactService - Buscando contatos com query:', query);

    try {
      const parsedQuery = this.queryParserService.parseQuery(query);
      const result = await this.contactRepository.findWithQuery(parsedQuery);

      console.log(
        '✅ ContactService - Contatos encontrados:',
        Array.isArray(result) ? result.length : result.data.length,
      );
      return result;
    } catch (error) {
      console.error('❌ ContactService - Erro ao buscar contatos:', error);
      throw error;
    }
  }

  async findOne(id: string): Promise<Contact> {
    console.log('🔍 ContactService - Buscando contato por ID:', id);

    try {
      const contact = await this.contactRepository.findById(id);
      if (!contact) {
        console.log('❌ ContactService - Contato não encontrado:', id);
        throw new NotFoundException(`Contato com ID ${id} não encontrado`);
      }

      console.log('✅ ContactService - Contato encontrado:', contact.id);
      return contact;
    } catch (error) {
      console.error('❌ ContactService - Erro ao buscar contato:', error);
      throw error;
    }
  }

  async findByEmail(email: string): Promise<Contact> {
    console.log('🔍 ContactService - Buscando contato por email:', email);

    try {
      const contact = await this.contactRepository.findOne({ email });
      if (!contact) {
        console.log(
          '❌ ContactService - Contato não encontrado por email:',
          email,
        );
        throw new NotFoundException(
          `Contato com email ${email} não encontrado`,
        );
      }

      console.log(
        '✅ ContactService - Contato encontrado por email:',
        contact.id,
      );
      return contact;
    } catch (error) {
      console.error(
        '❌ ContactService - Erro ao buscar contato por email:',
        error,
      );
      throw error;
    }
  }

  async update(
    id: string,
    updateContactDto: UpdateContactDto,
  ): Promise<Contact> {
    console.log('✏️ ContactService - Atualizando contato:', id);

    try {
      // Verificar se o contato existe
      await this.findOne(id);

      const contact = await this.contactRepository.update(id, updateContactDto);
      console.log(
        '✅ ContactService - Contato atualizado com sucesso:',
        contact.id,
      );
      return contact;
    } catch (error) {
      console.error('❌ ContactService - Erro ao atualizar contato:', error);
      throw error;
    }
  }

  async remove(id: string): Promise<Contact> {
    console.log('🗑️ ContactService - Removendo contato:', id);

    try {
      // Verificar se o contato existe
      await this.findOne(id);
      const result = await this.contactRepository.hardDelete(id);
      console.log('✅ ContactService - Contato removido com sucesso:', id);
      return result;
    } catch (error) {
      console.error('❌ ContactService - Erro ao remover contato:', error);
      throw error;
    }
  }

  async hardDelete(id: string): Promise<Contact> {
    console.log('💀 ContactService - Removendo contato permanentemente:', id);

    try {
      // Verificar se o contato existe
      await this.findOne(id);
      const result = await this.contactRepository.delete(id);
      console.log('✅ ContactService - Contato removido permanentemente:', id);
      return result;
    } catch (error) {
      console.error(
        '❌ ContactService - Erro ao remover contato permanentemente:',
        error,
      );
      throw error;
    }
  }

  async count(query?: ModelQuery<'Contact'>): Promise<number> {
    const parsedQuery = this.queryParserService.parseQuery(query);

    console.log(query, 'ORIGINAL QUERY - COUNT - CONTACT');
    console.log(parsedQuery, 'PARSED QUERY - COUNT - CONTACT');
    return this.contactRepository.count(parsedQuery);
  }

  async findDetails(id: string): Promise<any> {
    console.log('🔍 ContactService - Buscando detalhes do contato:', id);

    try {
      // Verificar se o contato existe
      const contact = await this.findOne(id);

      // Buscar channels do contato
      const channels = await this.prisma.channel.findMany({
        where: {
          contactId: id,
          deletedAt: null,
        },
        orderBy: {
          createdAt: 'desc',
        },
      });

      // Buscar threads relacionadas ao contato via ThreadMember
      const threadMembers = await this.prisma.threadMember.findMany({
        where: {
          entity: 'CONTACT',
          entityId: id,
        },
        include: {
          thread: {
            include: {
              dialogs: {
                orderBy: {
                  createdAt: 'desc',
                },
              },
              members: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      });

      const threads = threadMembers.map((member) => member.thread);
      const dialogs = threads.flatMap((thread) => thread.dialogs || []);

      console.log('✅ ContactService - Detalhes carregados:', {
        contactId: id,
        channelsCount: channels.length,
        threadsCount: threads.length,
        dialogsCount: dialogs.length,
      });

      return {
        contact,
        channels,
        threads,
        dialogs,
      };
    } catch (error) {
      console.error(
        '❌ ContactService - Erro ao buscar detalhes do contato:',
        error,
      );
      throw error;
    }
  }

  async exists(where: any): Promise<boolean> {
    return this.contactRepository.exists(where);
  }

  async findByPhone(phone: string, workspaceId: string): Promise<Contact | null> {
    return this.contactRepository.findOne({ phone, workspaceId });
  }
}
