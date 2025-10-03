import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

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

@Injectable()
export class ActionsService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    try {
      const actions = await this.prisma.action.findMany({
        include: {
          app: true,
        },
      });

      // Map database fields to frontend interface
      const mappedActions = actions.map((action) => ({
        id: action.id,
        name: action.name,
        type: action.type,
        category: action.category,
        subcategory: '', // Add default value since it's not in database
        icon: action.icon,
        color: action.color,
        label: action.label,
        input: action.input,
        output: action.output,
        config: action.config,
        messageType: action.messageType, // Map from message_type to messageType
        stop: action.stop,
        created_at: action.createdAt.toISOString(),
        updated_at: action.updatedAt.toISOString(),
      }));

      return {
        data: mappedActions,
        message: 'Actions fetched successfully',
      };
    } catch (error) {
      throw new HttpException(
        'Error fetching actions',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async findOne(id: string) {
    try {
      const action = await this.prisma.action.findUnique({
        where: { id },
        include: {
          app: true,
        },
      });

      if (!action) {
        throw new HttpException('Action not found', HttpStatus.NOT_FOUND);
      }

      // Map database fields to frontend interface
      const mappedAction = {
        id: action.id,
        name: action.name,
        type: action.type,
        category: action.category,
        subcategory: '', // Add default value since it's not in database
        icon: action.icon,
        color: action.color,
        label: action.label,
        input: action.input,
        output: action.output,
        config: action.config,
        messageType: action.messageType, // Map from message_type to messageType
        stop: action.stop,
        created_at: action.createdAt.toISOString(),
        updated_at: action.updatedAt.toISOString(),
      };

      return {
        data: mappedAction,
        message: 'Action fetched successfully',
      };
    } catch (error) {
      if (error.status === HttpStatus.NOT_FOUND) {
        throw error;
      }
      throw new HttpException(
        'Error fetching action',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async create(actionData: CreateActionData) {
    try {
      const action = await this.prisma.action.create({
        data: {
          id: actionData.id,
          name: actionData.name,
          type: actionData.type,
          category: actionData.category,
          icon: actionData.icon,
          color: actionData.color,
          label: actionData.label,
          input: actionData.input || {},
          output: actionData.output || {},
          config: actionData.config || {},
          messageType: actionData.messageType, // Map from messageType to message_type
          stop: actionData.stop,
          appId: actionData.app_id,
        },
        include: {
          app: true,
        },
      });

      // Map database fields to frontend interface
      const mappedAction = {
        id: action.id,
        name: action.name,
        type: action.type,
        category: action.category,
        subcategory: '', // Add default value since it's not in database
        icon: action.icon,
        color: action.color,
        label: action.label,
        input: action.input,
        output: action.output,
        config: action.config,
        messageType: action.messageType, // Map from message_type to messageType
        stop: action.stop,
        created_at: action.createdAt.toISOString(),
        updated_at: action.updatedAt.toISOString(),
      };

      return {
        data: mappedAction,
        message: 'Action created successfully',
      };
    } catch (error) {
      throw new HttpException(
        'Error creating action',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async update(id: string, actionData: Partial<CreateActionData>) {
    try {
      const existingAction = await this.prisma.action.findUnique({
        where: { id },
      });

      if (!existingAction) {
        throw new HttpException('Action not found', HttpStatus.NOT_FOUND);
      }

      const updateData: any = {};

      if (actionData.name !== undefined) updateData.name = actionData.name;
      if (actionData.type !== undefined) updateData.type = actionData.type;
      if (actionData.category !== undefined)
        updateData.category = actionData.category;
      if (actionData.icon !== undefined) updateData.icon = actionData.icon;
      if (actionData.color !== undefined) updateData.color = actionData.color;
      if (actionData.label !== undefined) updateData.label = actionData.label;
      if (actionData.input !== undefined) updateData.input = actionData.input;
      if (actionData.output !== undefined)
        updateData.output = actionData.output;
      if (actionData.config !== undefined)
        updateData.config = actionData.config;
      if (actionData.messageType !== undefined)
        updateData.message_type = actionData.messageType; // Map from messageType to message_type
      if (actionData.stop !== undefined) updateData.stop = actionData.stop;
      if (actionData.app_id !== undefined)
        updateData.app_id = actionData.app_id;

      const action = await this.prisma.action.update({
        where: { id },
        data: updateData,
        include: {
          app: true,
        },
      });

      // Map database fields to frontend interface
      const mappedAction = {
        id: action.id,
        name: action.name,
        type: action.type,
        category: action.category,
        subcategory: '', // Add default value since it's not in database
        icon: action.icon,
        color: action.color,
        label: action.label,
        input: action.input,
        output: action.output,
        config: action.config,
        messageType: action.messageType, // Map from message_type to messageType
        stop: action.stop,
        created_at: action.createdAt.toISOString(),
        updated_at: action.updatedAt.toISOString(),
      };

      return {
        data: mappedAction,
        message: 'Action updated successfully',
      };
    } catch (error) {
      if (error.status === HttpStatus.NOT_FOUND) {
        throw error;
      }
      throw new HttpException(
        'Error updating action',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async remove(id: string) {
    try {
      const existingAction = await this.prisma.action.findUnique({
        where: { id },
      });

      if (!existingAction) {
        throw new HttpException('Action not found', HttpStatus.NOT_FOUND);
      }

      await this.prisma.action.delete({
        where: { id },
      });

      return {
        data: null,
        message: 'Action deleted successfully',
      };
    } catch (error) {
      if (error.status === HttpStatus.NOT_FOUND) {
        throw error;
      }
      throw new HttpException(
        'Error deleting action',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
