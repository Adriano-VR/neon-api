import { Injectable, Logger } from '@nestjs/common';
import { RawContact } from 'prisma/types';
import { ModelQuery } from 'src/types/infTypes';
import { PrismaService } from '../../prisma/prisma.service';
import { QueryParserService } from '../../query-parser/query-parser.service';
import { GenericRepositoryMethod } from '../../repositories/generic-repositorie-methods';
import { CreateRawContactDto } from './dto/create-raw-contact';
import { UpdateRawContactType } from './dto/update-raw-contact';

@Injectable()
export class RawContactService {
  private readonly logger = new Logger(RawContactService.name);

  constructor(
    private readonly rawContactRepository: GenericRepositoryMethod<RawContact>,
    private readonly queryParserService: QueryParserService,
    private readonly prisma: PrismaService,
  ) {}

  async create(
    createRawContactDto: CreateRawContactDto,
    currentUserId: string,
  ): Promise<RawContact> {
    try {
      this.logger.log(`Creating raw contact: ${createRawContactDto.name}`);

      // Verificar se o workspace existe e o usuário tem acesso
      const workspace = await this.prisma.workspace.findFirst({
        where: {
          id: createRawContactDto.workspaceId,
          members: {
            some: {
              profileId: currentUserId,
            },
          },
        },
      });

      if (!workspace) {
        throw new Error('Workspace não encontrado ou usuário sem acesso');
      }

      // Verificar se já existe um contato com o mesmo email no workspace
      if (createRawContactDto.email) {
        const existingContact = await this.prisma.rawContact.findFirst({
          where: {
            email: createRawContactDto.email,
            workspaceId: createRawContactDto.workspaceId,
            deletedAt: null,
          },
        });

        if (existingContact) {
          throw new Error(
            'Já existe um contato com este email neste workspace',
          );
        }
      }

      // Verificar se já existe um contato com o mesmo place_id
      if (createRawContactDto.placeId) {
        const existingPlaceId = await this.prisma.rawContact.findFirst({
          where: {
            placeId: createRawContactDto.placeId,
            deletedAt: null,
          },
        });

        if (existingPlaceId) {
          throw new Error(
            'Já existe um contato com este Place ID',
          );
        }
      }

      const rawContact = await this.rawContactRepository.create({
        ...createRawContactDto,
        lastContact: createRawContactDto.lastContact || null,
        nextFollowUp: createRawContactDto.nextFollowUp || null,
      });

      this.logger.log(`Raw contact created successfully: ${rawContact.id}`);
      return rawContact;
    } catch (error) {
      this.logger.error(
        `Error creating raw contact: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  async findAll(
    query: ModelQuery<'RawContact'>,
  ): Promise<RawContact[] | { data: RawContact[]; count: number }> {
    try {
      this.logger.log('Finding all raw contacts');
      const parsedQuery = this.queryParserService.parseQuery(query);
      return await this.rawContactRepository.findWithQuery(parsedQuery);
    } catch (error) {
      this.logger.error(
        `Error finding raw contacts: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  async findOne(id: string): Promise<RawContact> {
    try {
      this.logger.log(`Finding raw contact: ${id}`);
      const rawContact = await this.rawContactRepository.findById(id);
      if (!rawContact) {
        throw new Error('Raw contact não encontrado');
      }
      return rawContact;
    } catch (error) {
      this.logger.error(
        `Error finding raw contact: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  async findByEmail(email: string): Promise<RawContact> {
    try {
      this.logger.log(`Finding raw contact by email: ${email}`);
      const rawContact = await this.prisma.rawContact.findFirst({
        where: {
          email,
          deletedAt: null,
        },
      });

      if (!rawContact) {
        throw new Error('Raw contact não encontrado');
      }

      return rawContact;
    } catch (error) {
      this.logger.error(
        `Error finding raw contact by email: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  async update(
    id: string,
    updateRawContactDto: UpdateRawContactType,
  ): Promise<RawContact> {
    try {
      this.logger.log(`Updating raw contact: ${id}`);

      // Verificar se o contato existe
      const existingContact = await this.rawContactRepository.findOne({ id });
      if (!existingContact) {
        throw new Error('Raw contact não encontrado');
      }

      // Se está atualizando o email, verificar se não existe outro contato com o mesmo email
      if (
        updateRawContactDto.email &&
        updateRawContactDto.email !== existingContact.email
      ) {
        const duplicateContact = await this.prisma.rawContact.findFirst({
          where: {
            email: updateRawContactDto.email,
            workspaceId: existingContact.workspaceId,
            id: { not: id },
            deletedAt: null,
          },
        });

        if (duplicateContact) {
          throw new Error(
            'Já existe outro contato com este email neste workspace',
          );
        }
      }

      // Se está atualizando o place_id, verificar se não existe outro contato com o mesmo place_id
      if (
        updateRawContactDto.placeId &&
        updateRawContactDto.placeId !== existingContact.placeId
      ) {
        const duplicatePlaceId = await this.prisma.rawContact.findFirst({
          where: {
            placeId: updateRawContactDto.placeId,
            id: { not: id },
            deletedAt: null,
          },
        });

        if (duplicatePlaceId) {
          throw new Error(
            'Já existe outro contato com este Place ID',
          );
        }
      }

      const updatedContact = await this.rawContactRepository.update(id, {
        ...updateRawContactDto,
        lastContact: updateRawContactDto.lastContact || null,
        nextFollowUp: updateRawContactDto.nextFollowUp || null,
      });

      this.logger.log(`Raw contact updated successfully: ${id}`);
      return updatedContact;
    } catch (error) {
      this.logger.error(
        `Error updating raw contact: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  async remove(id: string): Promise<RawContact> {
    try {
      this.logger.log(`Soft deleting raw contact: ${id}`);
      return await this.rawContactRepository.update(id, {
        deletedAt: new Date(),
      });
    } catch (error) {
      this.logger.error(
        `Error soft deleting raw contact: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  async hardDelete(id: string): Promise<RawContact> {
    try {
      this.logger.log(`Hard deleting raw contact: ${id}`);
      return await this.rawContactRepository.delete(id);
    } catch (error) {
      this.logger.error(
        `Error hard deleting raw contact: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  async count(query?: ModelQuery<'RawContact'>): Promise<number> {
    try {
      this.logger.log('Counting raw contacts');
      const parsedQuery = this.queryParserService.parseQuery(query);
      return await this.rawContactRepository.count(parsedQuery);
    } catch (error) {
      this.logger.error(
        `Error counting raw contacts: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  async exists(where: any): Promise<boolean> {
    try {
      this.logger.log('Checking if raw contact exists');
      return await this.rawContactRepository.exists(where);
    } catch (error) {
      this.logger.error(
        `Error checking raw contact existence: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }
}
