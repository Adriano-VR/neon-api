import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { App } from 'prisma/types';
import { QueryParserService } from 'src/query-parser/query-parser.service';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { ModelQuery } from 'src/types/infTypes';
import { CreateAppDto } from './dto/create-app';
import { UpdateAppDto } from './dto/update-app';

@Injectable()
export class AppsService {
  constructor(
    private readonly appRepository: GenericRepositoryMethod<App>,
    private readonly queryParserService: QueryParserService,
  ) {}

  async create(createDto: CreateAppDto): Promise<App> {
    // Se não veio slug, gerar a partir do nome
    const slug = createDto.slug || this.appRepository.makeSlug(createDto.name);

    const existing = await this.appRepository.findOne({ slug });
    if (existing) {
      throw new ConflictException('Já existe um app com este slug');
    }

    return this.appRepository.create({
      ...createDto,
      slug,
    });
  }

  async findAll(
    query: ModelQuery<'App'>,
  ): Promise<App[] | { data: App[]; count: number }> {
    const parsedQuery = this.queryParserService.parseQuery(query);
    return this.appRepository.findWithQuery(parsedQuery);
  }

  async count(query: ModelQuery<'App'>): Promise<number> {
    const parsedQuery = this.queryParserService.parseQuery(query);
    return this.appRepository.count(parsedQuery);
  }

  async findOne(id: string): Promise<App> {
    const entity = await this.appRepository.findById(id);
    if (!entity) {
      throw new NotFoundException(`App com ID ${id} não encontrado`);
    }
    return entity;
  }

  async findBySlug(slug: string): Promise<App> {
    const entity = await this.appRepository.findOne({ slug });
    if (!entity) {
      throw new NotFoundException(`App com slug ${slug} não encontrado`);
    }
    return entity;
  }

  async update(id: string, updateDto: UpdateAppDto): Promise<App> {
    // Verificar existência
    await this.findOne(id);

    // Se slug foi alterado, impedir duplicidade
    if (updateDto.slug) {
      const existing = await this.appRepository.findOne({
        slug: updateDto.slug,
      });
      if (existing && existing.id !== id) {
        throw new ConflictException('Já existe um app com este slug');
      }
    }

    return this.appRepository.update(id, updateDto);
  }

  async remove(id: string): Promise<void> {
    await this.appRepository.delete(id);
  }

  async hardDelete(id: string): Promise<void> {
    await this.appRepository.hardDelete(id);
  }
}
