import {
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Logger,
  Param,
  Post,
  Put,
  Query,
  Req,
  UseFilters,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import Stripe from 'stripe';
import { PrismaService } from '../../prisma/prisma.service';
import { StripeClient } from '../../stripe';
import { BillingService } from './billing.service';
import {
  AddAddonsDto,
  AlertsQueryDto,
  BillingQueryDto,
  CreateCheckoutSessionDto,
  CreateSubscriptionDto,
  CreatePaymentMethodDto,
  UpdatePaymentMethodDto,
  PaymentMethodParamsDto,
  CustomerPaymentMethodsQueryDto,
  ResolveAlertParamsDto,
  SubscriptionParamsDto,
  WorkspaceParamsDto,
} from './dto';
import { BillingExceptionFilter } from './filters/billing-exception.filter';

@ApiTags('billing')
@Controller('billing')
@UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
@UseFilters(BillingExceptionFilter)
export class BillingController {
  private readonly logger = new Logger(BillingController.name);
  private stripe: Stripe;

  constructor(
    private billingService: BillingService,
    private prisma: PrismaService,
    private configService: ConfigService,
  ) {
    const stripeKey = this.configService.get('STRIPE_SECRET_KEY');
    if (stripeKey) {
      this.stripe = new StripeClient().getClient();
    } else {
      this.logger.warn(
        '⚠️ STRIPE_SECRET_KEY não configurada - funcionalidades de billing desabilitadas',
      );
    }
  }

  // 🎯 CRIAR ASSINATURA
  @Post('subscriptions')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Criar nova assinatura' })
  @ApiResponse({ status: 201, description: 'Assinatura criada com sucesso' })
  @ApiResponse({ status: 400, description: 'Dados inválidos' })
  @ApiResponse({
    status: 404,
    description: 'Workspace ou plano não encontrado',
  })
  @ApiResponse({ status: 409, description: 'Assinatura já existe' })
  async createSubscription(@Body() data: CreateSubscriptionDto) {
    this.logger.log(
      `🎯 Criando nova assinatura para workspace: ${data.workspaceId}`,
    );

    const subscription = await this.billingService.createSubscription(
      data.workspaceId,
      data.planId,
      data.addonIds,
    );

    this.logger.log(`✅ Assinatura criada com sucesso: ${subscription.id}`);

    return {
      success: true,
      data: subscription,
      message: 'Assinatura criada com sucesso! 🎉',
    };
  }

  // 📋 LISTAR PLANO ATUAL DO USUÁRIO
  @Get('plans')
  @ApiOperation({ summary: 'Listar planos disponíveis ou obter plano atual' })
  @ApiResponse({ status: 200, description: 'Planos obtidos com sucesso' })
  async getPlans(@Query() query: BillingQueryDto) {
    const { workspaceId } = query;
    this.logger.log('📋 Listando planos...');

    try {
      const products = await this.billingService.getPlans(workspaceId);

      return {
        success: true,
        data: products,
        message: workspaceId
          ? `Plano atual obtido com sucesso! 📊`
          : `${products.length} produtos encontrados! 📊`,
      };
    } catch (error) {
      this.logger.error(`❌ Erro ao listar planos: ${error.message}`);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // 🛒 CRIAR SESSÃO DE CHECKOUT
  @Post('checkout/sessions')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Criar sessão de checkout do Stripe' })
  @ApiResponse({
    status: 201,
    description: 'Sessão de checkout criada com sucesso',
  })
  @ApiResponse({ status: 400, description: 'Dados inválidos' })
  async createCheckoutSession(@Body() data: CreateCheckoutSessionDto) {
    this.logger.log('🛒 Criando sessão de checkout...');
    this.logger.log('🛒 Dados recebidos:', JSON.stringify(data, null, 2));

    // Log detalhado das URLs para diagnóstico
    this.logger.log('🔍 Diagnóstico das URLs:');
    this.logger.log(
      `  - successUrl: "${data.successUrl}" (tipo: ${typeof data.successUrl})`,
    );
    this.logger.log(
      `  - cancelUrl: "${data.cancelUrl}" (tipo: ${typeof data.cancelUrl})`,
    );
    this.logger.log(
      `  - workspaceId: "${data.workspaceId}" (tipo: ${typeof data.workspaceId})`,
    );
    this.logger.log(
      `  - priceId: "${data.priceId}" (tipo: ${typeof data.priceId})`,
    );

    try {
      // Verificar se o Stripe está configurado
      if (!this.stripe) {
        this.logger.warn(
          '⚠️ Stripe não configurado, criando assinatura mock...',
        );
        this.logger.log(
          `🧪 Dados para mock: workspaceId=${data.workspaceId}, priceId=${data.priceId}`,
        );

        // Retornar uma sessão mock para desenvolvimento
        return {
          success: true,
          data: {
            id: `cs_mock_${Date.now()}`,
            url: `https://checkout.stripe.com/pay/mock_session_${Date.now()}`,
            status: 'open',
          },
          message: 'Sessão de checkout mock criada (Stripe não configurado) 🛒',
        };
      }

      const session = await this.billingService.createCheckoutSession(data);

      return {
        success: true,
        data: session,
        message: 'Sessão de checkout criada com sucesso! 🛒',
      };
    } catch (error) {
      // Se o erro for relacionado a dados de seed/mock, oferecer solução
      if (
        error.message.includes('No such customer') ||
        error.message.includes('No such price')
      ) {
        this.logger.warn('⚠️ Erro relacionado a dados de seed/mock detectado');

        // Tentar limpar e recriar
        try {
          this.logger.log('🔄 Tentando recriar sessão sem dados de seed...');
          const session = await this.billingService.createCheckoutSession(data);

          return {
            success: true,
            data: session,
            message: 'Sessão de checkout criada após limpeza de dados! 🛒',
          };
        } catch (retryError) {
          this.logger.error(
            `❌ Erro na segunda tentativa: ${retryError.message}`,
          );
        }
      }
      this.logger.error('❌ Erro ao criar sessão de checkout:', {
        error: error.message,
        stack: error.stack,
        data: JSON.stringify(data, null, 2),
      });

      // Re-lançar o erro para que seja capturado pelo filtro global
      throw error;
    }
  }

  // 💳 OBTER DADOS COMPLETOS DE BILLING DO WORKSPACE
  @Get('workspaces/:workspaceId')
  @ApiOperation({ summary: 'Obter dados completos de billing do workspace' })
  @ApiParam({ name: 'workspaceId', description: 'ID do workspace' })
  @ApiResponse({
    status: 200,
    description: 'Dados de billing obtidos com sucesso',
  })
  async getWorkspaceBillingData(@Param() params: WorkspaceParamsDto) {
    const { workspaceId } = params;
    this.logger.log(
      `💳 Obtendo dados completos de billing do workspace: ${workspaceId}`,
    );

    try {
      const billingData =
        await this.billingService.getWorkspaceBillingData(workspaceId);

      return {
        success: true,
        data: billingData,
        message: 'Dados de billing obtidos com sucesso! 💳',
      };
    } catch (error) {
      this.logger.error(`❌ Erro ao obter dados de billing: ${error.message}`);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // 🔧 ADICIONAR ADDONS À ASSINATURA
  @Post('subscriptions/:subscriptionId/addons')
  @ApiOperation({ summary: 'Adicionar addons à assinatura' })
  @ApiParam({ name: 'subscriptionId', description: 'ID da assinatura' })
  @ApiResponse({ status: 200, description: 'Addons adicionados com sucesso' })
  async addAddonsToSubscription(
    @Param() params: SubscriptionParamsDto,
    @Body() data: AddAddonsDto,
  ) {
    const { subscriptionId } = params;
    this.logger.log(`🔧 Adicionando addons à assinatura: ${subscriptionId}`);

    try {
      await this.billingService.addAddonsToSubscription(
        subscriptionId,
        data.addonIds,
      );

      return {
        success: true,
        message: 'Addons adicionados com sucesso! 🔧',
      };
    } catch (error) {
      this.logger.error(`❌ Erro ao adicionar addons: ${error.message}`);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // 🗑️ CANCELAR ASSINATURA
  @Delete('subscriptions/:subscriptionId')
  @ApiOperation({ summary: 'Cancelar assinatura' })
  @ApiParam({ name: 'subscriptionId', description: 'ID da assinatura' })
  @ApiResponse({ status: 200, description: 'Assinatura cancelada com sucesso' })
  async cancelSubscription(@Param() params: SubscriptionParamsDto) {
    const { subscriptionId } = params;
    this.logger.log(`🗑️ Cancelando assinatura: ${subscriptionId}`);

    try {
      await this.billingService.cancelSubscription(subscriptionId);

      return {
        success: true,
        message:
          'Assinatura cancelada com sucesso! Acesso será mantido até o final do período atual. 🗑️',
      };
    } catch (error) {
      this.logger.error(`❌ Erro ao cancelar assinatura: ${error.message}`);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // 📊 OBTER STATUS DO SERVIÇO
  @Get('workspaces/:workspaceId/service-status')
  @ApiOperation({ summary: 'Obter status do serviço do workspace' })
  @ApiParam({ name: 'workspaceId', description: 'ID do workspace' })
  @ApiResponse({
    status: 200,
    description: 'Status do serviço obtido com sucesso',
  })
  async getServiceStatus(@Param() params: WorkspaceParamsDto) {
    const { workspaceId } = params;
    this.logger.log(`📊 Obtendo status do serviço: ${workspaceId}`);

    try {
      const serviceStatus =
        await this.billingService.getServiceStatus(workspaceId);

      return {
        success: true,
        data: serviceStatus,
        message: 'Status do serviço obtido! 📊',
      };
    } catch (error) {
      this.logger.error(`❌ Erro ao obter status do serviço: ${error.message}`);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // ✅ REATIVAR SERVIÇOS
  @Post('workspaces/:workspaceId/reactivate')
  @ApiOperation({ summary: 'Reativar serviços do workspace' })
  @ApiParam({ name: 'workspaceId', description: 'ID do workspace' })
  @ApiResponse({ status: 200, description: 'Serviços reativados com sucesso' })
  async reactivateServices(@Param() params: WorkspaceParamsDto) {
    const { workspaceId } = params;
    this.logger.log(`✅ Reativando serviços: ${workspaceId}`);

    try {
      await this.billingService.reactivateServices(workspaceId);

      return {
        success: true,
        message: 'Serviços reativados com sucesso! ✅',
      };
    } catch (error) {
      this.logger.error(`❌ Erro ao reativar serviços: ${error.message}`);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // 🏠 CRIAR SESSÃO DO CUSTOMER PORTAL
  @Post('customer-portal/sessions')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Criar sessão do Customer Portal do Stripe' })
  @ApiResponse({ status: 201, description: 'Sessão criada com sucesso' })
  @ApiResponse({ status: 400, description: 'Dados inválidos' })
  @ApiResponse({
    status: 404,
    description: 'Workspace ou assinatura não encontrada',
  })
  async createCustomerPortalSession(
    @Body() data: { workspaceId: string; returnUrl: string },
  ) {
    this.logger.log(
      `🏠 Criando sessão do Customer Portal para workspace: ${data.workspaceId}`,
    );

    const session = await this.billingService.createCustomerPortalSession(
      data.workspaceId,
      data.returnUrl,
    );

    this.logger.log(`✅ Sessão do Customer Portal criada: ${session.id}`);

    return {
      success: true,
      data: session,
      message: 'Sessão do Customer Portal criada com sucesso! 🎉',
    };
  }

  // 📊 WEBHOOK DO STRIPE
  @Post('webhooks/stripe')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Processar webhook do Stripe' })
  @ApiResponse({ status: 200, description: 'Webhook processado com sucesso' })
  async handleStripeWebhook(
    @Req() req: Request & { rawBody: Buffer },
    @Headers('stripe-signature') signature: string,
  ) {
    this.logger.log('📊 Processando webhook do Stripe...');
    this.logger.log(
      `🔍 Signature recebida: ${signature ? 'Presente' : 'Ausente'}`,
    );

    try {
      const webhookSecret = this.configService.get('STRIPE_WEBHOOK_SECRET');
      if (!webhookSecret) {
        this.logger.error('❌ STRIPE_WEBHOOK_SECRET não configurada');
        throw new Error('STRIPE_WEBHOOK_SECRET não configurada');
      }

      // Obter o raw body do request
      const rawBody = req.rawBody;
      if (!rawBody) {
        throw new Error('Raw body não encontrado no request');
      }

      // Processar webhook usando o service
      await this.billingService.processStripeWebhook(
        rawBody,
        signature,
        webhookSecret,
      );

      this.logger.log('✅ Webhook processado com sucesso');
      return {
        success: true,
        message: 'Webhook processado com sucesso! 📊',
      };
    } catch (error) {
      this.logger.error(`❌ Erro ao processar webhook: ${error.message}`);
      this.logger.error(`❌ Stack trace: ${error.stack}`);

      // Para desenvolvimento: tentar processar sem validação de assinatura
      if (process.env.NODE_ENV === 'development') {
        this.logger.warn(
          '🧪 Modo desenvolvimento: tentando processar sem validação de assinatura',
        );
        try {
          const rawBody = req.rawBody;
          await this.billingService.processWebhookInDevelopmentMode(rawBody);

          return {
            success: true,
            message:
              'Webhook processado em modo desenvolvimento (sem validação) 🧪',
          };
        } catch (devError) {
          this.logger.error(
            `❌ Erro mesmo em modo desenvolvimento: ${devError.message}`,
          );
        }
      }

      // Retornar 200 mesmo com erro para não fazer o Stripe reenviar
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // 🔔 LISTAR ALERTAS DE BILLING
  @Get('workspaces/:workspaceId/alerts')
  @ApiOperation({ summary: 'Listar alertas de billing do workspace' })
  @ApiParam({ name: 'workspaceId', description: 'ID do workspace' })
  @ApiResponse({ status: 200, description: 'Alertas obtidos com sucesso' })
  async getBillingAlerts(
    @Param() params: WorkspaceParamsDto,
    @Query() query: AlertsQueryDto,
  ) {
    const { workspaceId } = params;
    const { isResolved } = query;
    this.logger.log(`🔔 Obtendo alertas de billing: ${workspaceId}`);

    try {
      const alerts = await this.billingService.getBillingAlerts(
        workspaceId,
        isResolved,
      );

      return {
        success: true,
        data: alerts,
        message: `${alerts.length} alertas encontrados! 🔔`,
      };
    } catch (error) {
      this.logger.error(`❌ Erro ao obter alertas: ${error.message}`);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // ✅ MARCAR ALERTA COMO RESOLVIDO
  @Put('alerts/:alertId/resolve')
  @ApiOperation({ summary: 'Marcar alerta como resolvido' })
  @ApiParam({ name: 'alertId', description: 'ID do alerta' })
  @ApiResponse({ status: 200, description: 'Alerta marcado como resolvido' })
  async resolveAlert(@Param() params: ResolveAlertParamsDto) {
    const { alertId } = params;
    this.logger.log(`✅ Marcando alerta como resolvido: ${alertId}`);

    try {
      const alert = await this.billingService.resolveAlert(alertId);

      return {
        success: true,
        data: alert,
        message: 'Alerta marcado como resolvido! ✅',
      };
    } catch (error) {
      this.logger.error(`❌ Erro ao resolver alerta: ${error.message}`);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // 📋 OBTER INVOICES
  @Get('subscriptions/:subscriptionId/invoices')
  @ApiOperation({ summary: 'Obter invoices da assinatura' })
  @ApiParam({ name: 'subscriptionId', description: 'ID da assinatura' })
  @ApiResponse({ status: 200, description: 'Invoices obtidos com sucesso' })
  async getInvoices(@Param() params: SubscriptionParamsDto) {
    const { subscriptionId } = params;
    this.logger.log(`📋 Obtendo invoices da assinatura: ${subscriptionId}`);

    try {
      const invoices = await this.billingService.getInvoices(subscriptionId);

      return {
        success: true,
        data: invoices,
        message: `${invoices.length} invoices encontrados! 📋`,
      };
    } catch (error) {
      this.logger.error(`❌ Erro ao obter invoices: ${error.message}`);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // 💳 MÉTODOS DE PAGAMENTO

  // 🎯 CRIAR MÉTODO DE PAGAMENTO
  @Post('payment-methods')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Criar novo método de pagamento' })
  @ApiResponse({ status: 201, description: 'Método de pagamento criado com sucesso' })
  @ApiResponse({ status: 400, description: 'Dados inválidos' })
  @ApiResponse({ status: 404, description: 'Customer não encontrado' })
  async createPaymentMethod(@Body() data: CreatePaymentMethodDto) {
    this.logger.log('💳 Criando novo método de pagamento...');

    try {
      const paymentMethod = await this.billingService.createPaymentMethod(data);

      return {
        success: true,
        data: paymentMethod,
        message: 'Método de pagamento criado com sucesso! 💳',
      };
    } catch (error) {
      this.logger.error(`❌ Erro ao criar método de pagamento: ${error.message}`);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // 📋 LISTAR MÉTODOS DE PAGAMENTO DO CUSTOMER
  @Get('payment-methods')
  @ApiOperation({ summary: 'Listar métodos de pagamento do customer' })
  @ApiResponse({ status: 200, description: 'Métodos de pagamento obtidos com sucesso' })
  async getCustomerPaymentMethods(@Query() query: CustomerPaymentMethodsQueryDto) {
    const { customerId } = query;
    this.logger.log(`📋 Listando métodos de pagamento do customer: ${customerId}`);

    try {
      const paymentMethods = await this.billingService.getCustomerPaymentMethods(customerId);

      return {
        success: true,
        data: paymentMethods,
        message: `${paymentMethods.length} métodos de pagamento encontrados! 💳`,
      };
    } catch (error) {
      this.logger.error(`❌ Erro ao listar métodos de pagamento: ${error.message}`);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // 🔄 ATUALIZAR MÉTODO DE PAGAMENTO
  @Put('payment-methods/:paymentMethodId')
  @ApiOperation({ summary: 'Atualizar método de pagamento' })
  @ApiParam({ name: 'paymentMethodId', description: 'ID do método de pagamento' })
  @ApiResponse({ status: 200, description: 'Método de pagamento atualizado com sucesso' })
  async updatePaymentMethod(
    @Param() params: PaymentMethodParamsDto,
    @Body() data: UpdatePaymentMethodDto,
  ) {
    const { paymentMethodId } = params;
    this.logger.log(`🔄 Atualizando método de pagamento: ${paymentMethodId}`);

    try {
      const paymentMethod = await this.billingService.updatePaymentMethod(
        paymentMethodId,
        data,
      );

      return {
        success: true,
        data: paymentMethod,
        message: 'Método de pagamento atualizado com sucesso! 🔄',
      };
    } catch (error) {
      this.logger.error(`❌ Erro ao atualizar método de pagamento: ${error.message}`);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // 🗑️ REMOVER MÉTODO DE PAGAMENTO
  @Delete('payment-methods/:paymentMethodId')
  @ApiOperation({ summary: 'Remover método de pagamento' })
  @ApiParam({ name: 'paymentMethodId', description: 'ID do método de pagamento' })
  @ApiResponse({ status: 200, description: 'Método de pagamento removido com sucesso' })
  async deletePaymentMethod(@Param() params: PaymentMethodParamsDto) {
    const { paymentMethodId } = params;
    this.logger.log(`🗑️ Removendo método de pagamento: ${paymentMethodId}`);

    try {
      const paymentMethod = await this.billingService.deletePaymentMethod(paymentMethodId);

      return {
        success: true,
        data: paymentMethod,
        message: 'Método de pagamento removido com sucesso! 🗑️',
      };
    } catch (error) {
      this.logger.error(`❌ Erro ao remover método de pagamento: ${error.message}`);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // 🎯 DEFINIR MÉTODO DE PAGAMENTO PADRÃO
  @Put('payment-methods/:paymentMethodId/set-default')
  @ApiOperation({ summary: 'Definir método de pagamento como padrão' })
  @ApiParam({ name: 'paymentMethodId', description: 'ID do método de pagamento' })
  @ApiResponse({ status: 200, description: 'Método de pagamento definido como padrão' })
  async setDefaultPaymentMethod(@Param() params: PaymentMethodParamsDto) {
    const { paymentMethodId } = params;
    this.logger.log(`🎯 Definindo método de pagamento como padrão: ${paymentMethodId}`);

    try {
      const paymentMethod = await this.billingService.setDefaultPaymentMethod(paymentMethodId);

      return {
        success: true,
        data: paymentMethod,
        message: 'Método de pagamento definido como padrão! 🎯',
      };
    } catch (error) {
      this.logger.error(`❌ Erro ao definir método padrão: ${error.message}`);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // 📊 OBTER MÉTODO DE PAGAMENTO PADRÃO
  @Get('payment-methods/default')
  @ApiOperation({ summary: 'Obter método de pagamento padrão do customer' })
  @ApiResponse({ status: 200, description: 'Método padrão obtido com sucesso' })
  async getDefaultPaymentMethod(@Query() query: CustomerPaymentMethodsQueryDto) {
    const { customerId } = query;
    this.logger.log(`📊 Obtendo método de pagamento padrão do customer: ${customerId}`);

    try {
      const paymentMethod = await this.billingService.getDefaultPaymentMethod(customerId);

      return {
        success: true,
        data: paymentMethod,
        message: paymentMethod 
          ? 'Método padrão encontrado! 📊' 
          : 'Nenhum método padrão encontrado',
      };
    } catch (error) {
      this.logger.error(`❌ Erro ao obter método padrão: ${error.message}`);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // 🔄 SINCRONIZAR MÉTODOS DE PAGAMENTO DO STRIPE
  @Post('payment-methods/sync')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Sincronizar métodos de pagamento do Stripe com o banco de dados' })
  @ApiResponse({ status: 200, description: 'Métodos de pagamento sincronizados com sucesso' })
  @ApiResponse({ status: 400, description: 'Dados inválidos' })
  @ApiResponse({ status: 404, description: 'Customer não encontrado' })
  async syncPaymentMethodsFromStripe(@Body() data: { customerId: string; workspaceId: string }) {
    this.logger.log(`🔄 Sincronizando métodos de pagamento do Stripe para customer: ${data.customerId}, workspace: ${data.workspaceId}`);

    try {
      const result = await this.billingService.syncPaymentMethodsFromStripe(data.customerId, data.workspaceId);

      this.logger.log(`✅ Sincronização concluída: ${result.synced} métodos processados (${result.created} criados, ${result.updated} atualizados)`);

      return {
        success: true,
        data: result,
        message: 'Métodos de pagamento sincronizados com sucesso! 🔄',
      };
    } catch (error) {
      this.logger.error(`❌ Erro ao sincronizar métodos de pagamento: ${error.message}`);
      return {
        success: false,
        error: error.message,
      };
    }
  }
}
