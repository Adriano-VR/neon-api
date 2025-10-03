import {
  Body,
  Controller,
  Delete,
  Get,
  HttpException,
  HttpStatus,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import { ActionsService } from './actions.service';

interface CreateActionData {
  id: string;
  name: string;
  type: string;
  category: string;
  icon: string;
  color: string;
  label: string;
  input?: any;
  output?: any;
  config?: any;
  messageType: string;
  stop: boolean;
  app_id: string;
}

@Controller('actions')
export class ActionsController {
  constructor(private readonly actionsService: ActionsService) {}

  @Get()
  async findAll() {
    try {
      return await this.actionsService.findAll();
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get(':uuid')
  async findOne(@Param('uuid') uuid: string) {
    try {
      return await this.actionsService.findOne(uuid);
    } catch (error) {
      if (error.status === HttpStatus.NOT_FOUND) {
        throw error;
      }
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Post()
  async create(@Body() actionData: CreateActionData) {
    try {
      return await this.actionsService.create(actionData);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Put(':uuid')
  async update(
    @Param('uuid') uuid: string,
    @Body() actionData: Partial<CreateActionData>,
  ) {
    try {
      return await this.actionsService.update(uuid, actionData);
    } catch (error) {
      if (error.status === HttpStatus.NOT_FOUND) {
        throw error;
      }
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Delete(':uuid')
  async remove(@Param('uuid') uuid: string) {
    try {
      return await this.actionsService.remove(uuid);
    } catch (error) {
      if (error.status === HttpStatus.NOT_FOUND) {
        throw error;
      }
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
