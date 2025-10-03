import {
  Body,
  Controller,
  Delete,
  Get,
  HttpException,
  HttpStatus,
  Logger,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { JwtAuthGuard } from 'src/auth/jwt.auth.guard';
import { ModelQuery } from 'src/types/infTypes';
import { CreateRawContactSchema } from './dto/create-raw-contact';
import {
  RawContactEmailSchema,
  RawContactIdDto,
  RawContactIdSchema,
} from './dto/params-raw-contact';
import {
  UpdateRawContactSchema,
  UpdateRawContactType,
} from './dto/update-raw-contact';
import { RawContactService } from './raw-contact.service';

@ApiTags('Raw Contacts')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('raw-contacts')
export class RawContactController {
  private readonly logger = new Logger(RawContactController.name);

  constructor(private readonly rawContactService: RawContactService) { }

  private handleValidationError(error: any): never {
    if (error.name === 'ZodError') {
      const message = error.errors.map((err: any) => err.message).join(', ');
      throw new HttpException(
        {
          statusCode: HttpStatus.BAD_REQUEST,
          message: 'Dados inválidos',
          errors: error.errors,
        },
        HttpStatus.BAD_REQUEST,
      );
    }
    throw error;
  }

  @Post()
  @ApiOperation({ summary: 'Criar um novo raw contact' })

  @ApiResponse({ status: 201, description: 'Raw contact criado com sucesso' })
  @ApiResponse({ status: 400, description: 'Dados inválidos' })
  @ApiResponse({ status: 401, description: 'Não autorizado' })
  async create(@Body() body: any, @Req() req: any) {
    try {
      const currentUserId = req.user?.sub;

      const createRawContactDto = CreateRawContactSchema.parse(body);
      const rawContact = await this.rawContactService.create(
        createRawContactDto,
        currentUserId,
      );

      return {
        statusCode: HttpStatus.CREATED,
        message: 'Raw contact criado com sucesso',
        data: rawContact,
      };
    } catch (error) {
      this.handleValidationError(error);
    }
  }

  @Get()
  @ApiOperation({ summary: 'Listar todos os raw contacts' })
  @ApiResponse({
    status: 200,
    description: 'Lista de raw contacts retornada com sucesso',
  })
  @ApiResponse({ status: 401, description: 'Não autorizado' })
  async findAll(@Query() query: ModelQuery<'RawContact'>) {
    try {
      const result = await this.rawContactService.findAll(query);
      return result
    } catch (error) {
      this.logger.error(
        `Error finding raw contacts: ${error.message}`,
        error.stack,
      );
      throw new HttpException(
        'Erro interno do servidor',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('count')
  @ApiOperation({ summary: 'Contar raw contacts' })
  @ApiResponse({ status: 200, description: 'Contagem retornada com sucesso' })
  @ApiResponse({ status: 401, description: 'Não autorizado' })
  async count(@Query() query: ModelQuery<'RawContact'>) {
    try {
      const count = await this.rawContactService.count(query);
      return {
        statusCode: HttpStatus.OK,
        message: 'Contagem realizada com sucesso',
        data: { count },
      };
    } catch (error) {
      this.logger.error(
        `Error counting raw contacts: ${error.message}`,
        error.stack,
      );
      throw new HttpException(
        'Erro interno do servidor',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar raw contact por ID' })
  @ApiResponse({
    status: 200,
    description: 'Raw contact encontrado com sucesso',
  })
  @ApiResponse({ status: 404, description: 'Raw contact não encontrado' })
  @ApiResponse({ status: 401, description: 'Não autorizado' })
  async findOne(@Param() params: any) {
    try {
      const rawContactIdDto = RawContactIdSchema.parse(params);
      const rawContact = await this.rawContactService.findOne(
        rawContactIdDto.id,
      );

      return {
        statusCode: HttpStatus.OK,
        message: 'Raw contact encontrado com sucesso',
        data: rawContact,
      };
    } catch (error) {
      this.handleValidationError(error);
    }
  }

  @Get('email/:email')
  @ApiOperation({ summary: 'Buscar raw contact por email' })
  @ApiResponse({
    status: 200,
    description: 'Raw contact encontrado com sucesso',
  })
  @ApiResponse({ status: 404, description: 'Raw contact não encontrado' })
  @ApiResponse({ status: 401, description: 'Não autorizado' })
  async findByEmail(@Param() params: any) {
    try {
      const rawContactEmailDto = RawContactEmailSchema.parse(params);
      const rawContact = await this.rawContactService.findByEmail(
        rawContactEmailDto.email,
      );

      return {
        statusCode: HttpStatus.OK,
        message: 'Raw contact encontrado com sucesso',
        data: rawContact,
      };
    } catch (error) {
      this.handleValidationError(error);
    }
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Atualizar raw contact' })
  @ApiResponse({
    status: 200,
    description: 'Raw contact atualizado com sucesso',
  })
  @ApiResponse({ status: 404, description: 'Raw contact não encontrado' })
  @ApiResponse({ status: 400, description: 'Dados inválidos' })
  @ApiResponse({ status: 401, description: 'Não autorizado' })
  async update(
    @Param() params: any,
    @Body() body: UpdateRawContactType,
  ) {
    try {
      const rawContactIdDto = RawContactIdSchema.parse(params);
      const updateRawContactDto = UpdateRawContactSchema.parse(body);

      const rawContact = await this.rawContactService.update(
        rawContactIdDto.id,
        updateRawContactDto,
      );

      return {
        statusCode: HttpStatus.OK,
        message: 'Raw contact atualizado com sucesso',
        data: rawContact,
      };
    } catch (error) {
      this.handleValidationError(error);
    }
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remover raw contact (soft delete)' })
  @ApiResponse({ status: 200, description: 'Raw contact removido com sucesso' })
  @ApiResponse({ status: 404, description: 'Raw contact não encontrado' })
  @ApiResponse({ status: 401, description: 'Não autorizado' })
  async remove(@Param() params: any) {
    try {
      const rawContactIdDto = RawContactIdSchema.parse(params);
      const rawContact = await this.rawContactService.remove(
        rawContactIdDto.id,
      );

      return {
        statusCode: HttpStatus.OK,
        message: 'Raw contact removido com sucesso',
        data: rawContact,
      };
    } catch (error) {
      this.handleValidationError(error);
    }
  }

  @Delete(':id/hard')
  @ApiOperation({
    summary: 'Remover raw contact permanentemente (hard delete)',
  })
  @ApiResponse({
    status: 200,
    description: 'Raw contact removido permanentemente com sucesso',
  })
  @ApiResponse({ status: 404, description: 'Raw contact não encontrado' })
  @ApiResponse({ status: 401, description: 'Não autorizado' })
  async hardDelete(@Param() params: any) {
    try {
      const rawContactIdDto = RawContactIdSchema.parse(params);
      const rawContact = await this.rawContactService.hardDelete(
        rawContactIdDto.id,
      );

      return {
        statusCode: HttpStatus.OK,
        message: 'Raw contact removido permanentemente com sucesso',
        data: rawContact,
      };
    } catch (error) {
      this.handleValidationError(error);
    }
  }
}
