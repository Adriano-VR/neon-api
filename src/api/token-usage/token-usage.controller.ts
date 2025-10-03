import {
  Controller,
  Get,
  Query,
  Req,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../auth/jwt.auth.guard';
import { TokenUsageService } from '../../services/token-usage.service';
import { PrismaService } from '../../prisma/prisma.service';

@Controller('token-usage')
@UseGuards(JwtAuthGuard)
export class TokenUsageController {
  constructor(
    private readonly tokenUsageService: TokenUsageService,
    private readonly prisma: PrismaService,
  ) {}

  @Get('report')
  async getUsageReport(
    @Req() req: any,
    @Query('period') period: 'daily' | 'monthly' = 'monthly',
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('workspaceId') workspaceId?: string,
  ) {
    try {
      const user = req.user;
      const targetWorkspaceId = workspaceId || user.workspaceId;

      if (!targetWorkspaceId) {
        throw new BadRequestException('WorkspaceId é obrigatório');
      }

      // Verificar se o usuário tem acesso ao workspace
      const hasAccess = await this.verifyWorkspaceAccess(
        user.id,
        targetWorkspaceId,
      );
      if (!hasAccess) {
        throw new BadRequestException('Acesso negado ao workspace');
      }

      const parsedStartDate = startDate ? new Date(startDate) : undefined;
      const parsedEndDate = endDate ? new Date(endDate) : undefined;

      const report = await this.tokenUsageService.getUsageReport(
        targetWorkspaceId,
        period,
        parsedStartDate,
        parsedEndDate,
      );

      return {
        success: true,
        data: report,
      };
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Get('current-usage')
  async getCurrentUsage(
    @Req() req: any,
    @Query('workspaceId') workspaceId?: string,
  ) {
    try {
      const user = req.user;
      const targetWorkspaceId = workspaceId || user.workspaceId;

      if (!targetWorkspaceId) {
        throw new BadRequestException('WorkspaceId é obrigatório');
      }

      if (!user?.id) {
        throw new BadRequestException('User ID é obrigatório');
      }

      const hasAccess = await this.verifyWorkspaceAccess(
        user.id,
        targetWorkspaceId,
      );

      if (!hasAccess) {
        throw new BadRequestException('Acesso negado ao workspace');
      }

      // Buscar uso atual do mês e do dia
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const startOfDay = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate(),
      );

      // Buscar limites do plano
      const workspace = await this.prisma.workspace.findUnique({
        where: { id: targetWorkspaceId },
        include: {
          subscription: {
            include: {
              price: {
                include: {
                  product: {
                    include: {
                      planLimits: true,
                    },
                  },
                },
              },
            },
          },
        },
      });

      const planLimits = workspace?.subscription?.price?.product?.planLimits;

      // Criar estrutura de dados padrão
      const defaultReport = {
        aggregations: [],
        limits: planLimits,
        summary: {
          totalTokens: 0,
          totalCost: 0,
          totalRequests: 0,
        },
      };

      try {
        const [monthlyReport, dailyReport] = await Promise.all([
          this.tokenUsageService.getUsageReport(
            targetWorkspaceId,
            'monthly',
            startOfMonth,
          ),
          this.tokenUsageService.getUsageReport(
            targetWorkspaceId,
            'daily',
            startOfDay,
          ),
        ]);

        return {
          success: true,
          data: {
            monthly: monthlyReport,
            daily: dailyReport,
            timestamp: new Date().toISOString(),
          },
        };
      } catch (error) {
        // Se não conseguir buscar os relatórios, retornar dados vazios
        console.log(
          '⚠️ Não foi possível buscar relatórios de uso, retornando dados vazios:',
          error.message,
        );

        return {
          success: true,
          data: {
            monthly: defaultReport,
            daily: defaultReport,
            timestamp: new Date().toISOString(),
          },
        };
      }
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Get('limits')
  async getUsageLimits(
    @Req() req: any,
    @Query('workspaceId') workspaceId?: string,
  ) {
    try {
      const user = req.user;
      const targetWorkspaceId = workspaceId || user.workspaceId;

      if (!targetWorkspaceId) {
        throw new BadRequestException('WorkspaceId é obrigatório');
      }

      const hasAccess = await this.verifyWorkspaceAccess(
        user.id,
        targetWorkspaceId,
      );
      if (!hasAccess) {
        throw new BadRequestException('Acesso negado ao workspace');
      }

      const limitCheck = await this.tokenUsageService.checkUsageLimits(
        targetWorkspaceId,
        user.id,
      );

      return {
        success: true,
        data: {
          limits: limitCheck.limits,
          allowed: limitCheck.allowed,
          reason: limitCheck.reason,
          currentUsage: limitCheck.currentUsage,
        },
      };
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Get('alerts')
  async getUsageAlerts(
    @Req() req: any,
    @Query('workspaceId') workspaceId?: string,
    @Query('status') status?: 'ACTIVE' | 'WARNING' | 'EXCEEDED' | 'SUSPENDED',
  ) {
    try {
      const user = req.user;
      const targetWorkspaceId = workspaceId || user.workspaceId;

      if (!targetWorkspaceId) {
        throw new BadRequestException('WorkspaceId é obrigatório');
      }

      const hasAccess = await this.verifyWorkspaceAccess(
        user.id,
        targetWorkspaceId,
      );
      if (!hasAccess) {
        throw new BadRequestException('Acesso negado ao workspace');
      }

      const alerts = await this.getWorkspaceAlerts(targetWorkspaceId, status);

      return {
        success: true,
        data: alerts,
      };
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Get('usage-by-agent')
  async getUsageByAgent(
    @Req() req: any,
    @Query('workspaceId') workspaceId?: string,
    @Query('period') period: 'daily' | 'monthly' = 'monthly',
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    try {
      const user = req.user;
      const targetWorkspaceId = workspaceId || user.workspaceId;

      if (!targetWorkspaceId) {
        throw new BadRequestException('WorkspaceId é obrigatório');
      }

      const hasAccess = await this.verifyWorkspaceAccess(
        user.id,
        targetWorkspaceId,
      );
      if (!hasAccess) {
        throw new BadRequestException('Acesso negado ao workspace');
      }

      const parsedStartDate = startDate ? new Date(startDate) : undefined;
      const parsedEndDate = endDate ? new Date(endDate) : undefined;

      const agentUsage = await this.getUsageByAgentReport(
        targetWorkspaceId,
        period,
        parsedStartDate,
        parsedEndDate,
      );

      return {
        success: true,
        data: agentUsage,
      };
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Get('usage-by-user')
  async getUsageByUser(
    @Req() req: any,
    @Query('workspaceId') workspaceId?: string,
    @Query('period') period: 'daily' | 'monthly' = 'monthly',
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    try {
      const user = req.user;
      const targetWorkspaceId = workspaceId || user.workspaceId;

      if (!targetWorkspaceId) {
        throw new BadRequestException('WorkspaceId é obrigatório');
      }

      const hasAccess = await this.verifyWorkspaceAccess(
        user.id,
        targetWorkspaceId,
      );
      if (!hasAccess) {
        throw new BadRequestException('Acesso negado ao workspace');
      }

      const parsedStartDate = startDate ? new Date(startDate) : undefined;
      const parsedEndDate = endDate ? new Date(endDate) : undefined;

      const userUsage = await this.getUsageByUserReport(
        targetWorkspaceId,
        period,
        parsedStartDate,
        parsedEndDate,
      );

      return {
        success: true,
        data: userUsage,
      };
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  // Métodos auxiliares privados
  private async verifyWorkspaceAccess(
    userId: string,
    workspaceId: string,
  ): Promise<boolean> {
    try {
      const member = await this.prisma.workspaceMember.findFirst({
        where: {
          profileId: userId,
          workspaceId,
          status: 'ACTIVE',
        },
      });

      return !!member;
    } catch (error) {
      return false;
    }
  }

  private async getWorkspaceAlerts(workspaceId: string, status?: string) {
    try {
      const whereClause: any = { workspaceId };
      if (status) {
        whereClause.status = status;
      }

      const alerts = await this.prisma.usageLimitAlert.findMany({
        where: whereClause,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      });

      return alerts;
    } catch (error) {
      throw error;
    }
  }

  private async getUsageByAgentReport(
    workspaceId: string,
    period: 'daily' | 'monthly',
    startDate?: Date,
    endDate?: Date,
  ) {
    try {
      const whereClause: any = {
        workspaceId,
        period,
        agentId: { not: null },
      };

      if (startDate || endDate) {
        whereClause.periodStart = {};
        if (startDate) whereClause.periodStart.gte = startDate;
        if (endDate) whereClause.periodStart.lte = endDate;
      }

      const agentUsage = await this.prisma.tokenUsageAggregation.findMany({
        where: whereClause,
        include: {
          agent: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
        },
        orderBy: [{ totalTokens: 'desc' }, { periodStart: 'desc' }],
      });

      return agentUsage;
    } catch (error) {
      throw error;
    }
  }

  private async getUsageByUserReport(
    workspaceId: string,
    period: 'daily' | 'monthly',
    startDate?: Date,
    endDate?: Date,
  ) {
    try {
      const whereClause: any = {
        workspaceId,
        period,
        userId: { not: null },
      };

      if (startDate || endDate) {
        whereClause.periodStart = {};
        if (startDate) whereClause.periodStart.gte = startDate;
        if (endDate) whereClause.periodStart.lte = endDate;
      }

      const userUsage = await this.prisma.tokenUsageAggregation.findMany({
        where: whereClause,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
        orderBy: [{ totalTokens: 'desc' }, { periodStart: 'desc' }],
      });

      return userUsage;
    } catch (error) {
      throw error;
    }
  }
}
