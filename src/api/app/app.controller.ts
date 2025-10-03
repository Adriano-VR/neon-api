import {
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
} from '@nestjs/common';
import { ZodValidationPipe } from 'nestjs-zod';
import { ModelQuery } from 'src/types/infTypes';
import { AppsService } from './app.service';
import { CreateAppDto, CreateAppSchema } from './dto/create-app';
import {
  AppIdDto,
  AppIdSchema,
  AppSlugDto,
  AppSlugSchema,
} from './dto/params-app';
import { UpdateAppDto, UpdateAppSchema } from './dto/update-app';

@Controller('apps')
export class AppsController {
  constructor(private readonly appsService: AppsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body(new ZodValidationPipe(CreateAppSchema)) createDto: CreateAppDto,
  ) {
    return this.appsService.create(createDto);
  }

  @Get()
  async findAll(@Query() query: ModelQuery<'App'>) {
    return this.appsService.findAll(query);
  }

  @Get('count')
  async count(@Query() query: ModelQuery<'App'>) {
    return { count: await this.appsService.count(query) };
  }

  @Get(':id')
  async findOne(@Param(new ZodValidationPipe(AppIdSchema)) params: AppIdDto) {
    return this.appsService.findOne(params.id);
  }

  @Get('slug/:slug')
  async findBySlug(
    @Param(new ZodValidationPipe(AppSlugSchema)) params: AppSlugDto,
  ) {
    return this.appsService.findBySlug(params.slug);
  }

  @Patch(':id')
  async update(
    @Param(new ZodValidationPipe(AppIdSchema)) params: AppIdDto,
    @Body(new ZodValidationPipe(UpdateAppSchema)) updateDto: UpdateAppDto,
  ) {
    return this.appsService.update(params.id, updateDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param(new ZodValidationPipe(AppIdSchema)) params: AppIdDto) {
    await this.appsService.remove(params.id);
    return { message: 'App removido com sucesso' };
  }

  @Delete(':id/hard')
  @HttpCode(HttpStatus.NO_CONTENT)
  async hardDelete(
    @Param(new ZodValidationPipe(AppIdSchema)) params: AppIdDto,
  ) {
    await this.appsService.hardDelete(params.id);
    return { message: 'App removido permanentemente' };
  }
}
