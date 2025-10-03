"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var BillingController_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.BillingController = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const swagger_1 = require("@nestjs/swagger");
const prisma_service_1 = require("../../prisma/prisma.service");
const stripe_1 = require("../../stripe");
const billing_service_1 = require("./billing.service");
const dto_1 = require("./dto");
const billing_exception_filter_1 = require("./filters/billing-exception.filter");
let BillingController = BillingController_1 = class BillingController {
    constructor(billingService, prisma, configService) {
        this.billingService = billingService;
        this.prisma = prisma;
        this.configService = configService;
        this.logger = new common_1.Logger(BillingController_1.name);
        const stripeKey = this.configService.get('STRIPE_SECRET_KEY');
        if (stripeKey) {
            this.stripe = new stripe_1.StripeClient().getClient();
        }
        else {
            this.logger.warn('⚠️ STRIPE_SECRET_KEY não configurada - funcionalidades de billing desabilitadas');
        }
    }
    createSubscription(data) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`🎯 Criando nova assinatura para workspace: ${data.workspaceId}`);
            const subscription = yield this.billingService.createSubscription(data.workspaceId, data.planId, data.addonIds);
            this.logger.log(`✅ Assinatura criada com sucesso: ${subscription.id}`);
            return {
                success: true,
                data: subscription,
                message: 'Assinatura criada com sucesso! 🎉',
            };
        });
    }
    getPlans(query) {
        return __awaiter(this, void 0, void 0, function* () {
            const { workspaceId } = query;
            this.logger.log('📋 Listando planos...');
            try {
                const products = yield this.billingService.getPlans(workspaceId);
                return {
                    success: true,
                    data: products,
                    message: workspaceId
                        ? `Plano atual obtido com sucesso! 📊`
                        : `${products.length} produtos encontrados! 📊`,
                };
            }
            catch (error) {
                this.logger.error(`❌ Erro ao listar planos: ${error.message}`);
                return {
                    success: false,
                    error: error.message,
                };
            }
        });
    }
    createCheckoutSession(data) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log('🛒 Criando sessão de checkout...');
            this.logger.log('🛒 Dados recebidos:', JSON.stringify(data, null, 2));
            this.logger.log('🔍 Diagnóstico das URLs:');
            this.logger.log(`  - successUrl: "${data.successUrl}" (tipo: ${typeof data.successUrl})`);
            this.logger.log(`  - cancelUrl: "${data.cancelUrl}" (tipo: ${typeof data.cancelUrl})`);
            this.logger.log(`  - workspaceId: "${data.workspaceId}" (tipo: ${typeof data.workspaceId})`);
            this.logger.log(`  - priceId: "${data.priceId}" (tipo: ${typeof data.priceId})`);
            try {
                if (!this.stripe) {
                    this.logger.warn('⚠️ Stripe não configurado, criando assinatura mock...');
                    this.logger.log(`🧪 Dados para mock: workspaceId=${data.workspaceId}, priceId=${data.priceId}`);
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
                const session = yield this.billingService.createCheckoutSession(data);
                return {
                    success: true,
                    data: session,
                    message: 'Sessão de checkout criada com sucesso! 🛒',
                };
            }
            catch (error) {
                if (error.message.includes('No such customer') ||
                    error.message.includes('No such price')) {
                    this.logger.warn('⚠️ Erro relacionado a dados de seed/mock detectado');
                    try {
                        this.logger.log('🔄 Tentando recriar sessão sem dados de seed...');
                        const session = yield this.billingService.createCheckoutSession(data);
                        return {
                            success: true,
                            data: session,
                            message: 'Sessão de checkout criada após limpeza de dados! 🛒',
                        };
                    }
                    catch (retryError) {
                        this.logger.error(`❌ Erro na segunda tentativa: ${retryError.message}`);
                    }
                }
                this.logger.error('❌ Erro ao criar sessão de checkout:', {
                    error: error.message,
                    stack: error.stack,
                    data: JSON.stringify(data, null, 2),
                });
                throw error;
            }
        });
    }
    getWorkspaceBillingData(params) {
        return __awaiter(this, void 0, void 0, function* () {
            const { workspaceId } = params;
            this.logger.log(`💳 Obtendo dados completos de billing do workspace: ${workspaceId}`);
            try {
                const billingData = yield this.billingService.getWorkspaceBillingData(workspaceId);
                return {
                    success: true,
                    data: billingData,
                    message: 'Dados de billing obtidos com sucesso! 💳',
                };
            }
            catch (error) {
                this.logger.error(`❌ Erro ao obter dados de billing: ${error.message}`);
                return {
                    success: false,
                    error: error.message,
                };
            }
        });
    }
    addAddonsToSubscription(params, data) {
        return __awaiter(this, void 0, void 0, function* () {
            const { subscriptionId } = params;
            this.logger.log(`🔧 Adicionando addons à assinatura: ${subscriptionId}`);
            try {
                yield this.billingService.addAddonsToSubscription(subscriptionId, data.addonIds);
                return {
                    success: true,
                    message: 'Addons adicionados com sucesso! 🔧',
                };
            }
            catch (error) {
                this.logger.error(`❌ Erro ao adicionar addons: ${error.message}`);
                return {
                    success: false,
                    error: error.message,
                };
            }
        });
    }
    cancelSubscription(params) {
        return __awaiter(this, void 0, void 0, function* () {
            const { subscriptionId } = params;
            this.logger.log(`🗑️ Cancelando assinatura: ${subscriptionId}`);
            try {
                yield this.billingService.cancelSubscription(subscriptionId);
                return {
                    success: true,
                    message: 'Assinatura cancelada com sucesso! Acesso será mantido até o final do período atual. 🗑️',
                };
            }
            catch (error) {
                this.logger.error(`❌ Erro ao cancelar assinatura: ${error.message}`);
                return {
                    success: false,
                    error: error.message,
                };
            }
        });
    }
    getServiceStatus(params) {
        return __awaiter(this, void 0, void 0, function* () {
            const { workspaceId } = params;
            this.logger.log(`📊 Obtendo status do serviço: ${workspaceId}`);
            try {
                const serviceStatus = yield this.billingService.getServiceStatus(workspaceId);
                return {
                    success: true,
                    data: serviceStatus,
                    message: 'Status do serviço obtido! 📊',
                };
            }
            catch (error) {
                this.logger.error(`❌ Erro ao obter status do serviço: ${error.message}`);
                return {
                    success: false,
                    error: error.message,
                };
            }
        });
    }
    reactivateServices(params) {
        return __awaiter(this, void 0, void 0, function* () {
            const { workspaceId } = params;
            this.logger.log(`✅ Reativando serviços: ${workspaceId}`);
            try {
                yield this.billingService.reactivateServices(workspaceId);
                return {
                    success: true,
                    message: 'Serviços reativados com sucesso! ✅',
                };
            }
            catch (error) {
                this.logger.error(`❌ Erro ao reativar serviços: ${error.message}`);
                return {
                    success: false,
                    error: error.message,
                };
            }
        });
    }
    createCustomerPortalSession(data) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`🏠 Criando sessão do Customer Portal para workspace: ${data.workspaceId}`);
            const session = yield this.billingService.createCustomerPortalSession(data.workspaceId, data.returnUrl);
            this.logger.log(`✅ Sessão do Customer Portal criada: ${session.id}`);
            return {
                success: true,
                data: session,
                message: 'Sessão do Customer Portal criada com sucesso! 🎉',
            };
        });
    }
    handleStripeWebhook(req, signature) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log('📊 Processando webhook do Stripe...');
            this.logger.log(`🔍 Signature recebida: ${signature ? 'Presente' : 'Ausente'}`);
            try {
                const webhookSecret = this.configService.get('STRIPE_WEBHOOK_SECRET');
                if (!webhookSecret) {
                    this.logger.error('❌ STRIPE_WEBHOOK_SECRET não configurada');
                    throw new Error('STRIPE_WEBHOOK_SECRET não configurada');
                }
                const rawBody = req.rawBody;
                if (!rawBody) {
                    throw new Error('Raw body não encontrado no request');
                }
                yield this.billingService.processStripeWebhook(rawBody, signature, webhookSecret);
                this.logger.log('✅ Webhook processado com sucesso');
                return {
                    success: true,
                    message: 'Webhook processado com sucesso! 📊',
                };
            }
            catch (error) {
                this.logger.error(`❌ Erro ao processar webhook: ${error.message}`);
                this.logger.error(`❌ Stack trace: ${error.stack}`);
                if (process.env.NODE_ENV === 'development') {
                    this.logger.warn('🧪 Modo desenvolvimento: tentando processar sem validação de assinatura');
                    try {
                        const rawBody = req.rawBody;
                        yield this.billingService.processWebhookInDevelopmentMode(rawBody);
                        return {
                            success: true,
                            message: 'Webhook processado em modo desenvolvimento (sem validação) 🧪',
                        };
                    }
                    catch (devError) {
                        this.logger.error(`❌ Erro mesmo em modo desenvolvimento: ${devError.message}`);
                    }
                }
                return {
                    success: false,
                    error: error.message,
                };
            }
        });
    }
    getBillingAlerts(params, query) {
        return __awaiter(this, void 0, void 0, function* () {
            const { workspaceId } = params;
            const { isResolved } = query;
            this.logger.log(`🔔 Obtendo alertas de billing: ${workspaceId}`);
            try {
                const alerts = yield this.billingService.getBillingAlerts(workspaceId, isResolved);
                return {
                    success: true,
                    data: alerts,
                    message: `${alerts.length} alertas encontrados! 🔔`,
                };
            }
            catch (error) {
                this.logger.error(`❌ Erro ao obter alertas: ${error.message}`);
                return {
                    success: false,
                    error: error.message,
                };
            }
        });
    }
    resolveAlert(params) {
        return __awaiter(this, void 0, void 0, function* () {
            const { alertId } = params;
            this.logger.log(`✅ Marcando alerta como resolvido: ${alertId}`);
            try {
                const alert = yield this.billingService.resolveAlert(alertId);
                return {
                    success: true,
                    data: alert,
                    message: 'Alerta marcado como resolvido! ✅',
                };
            }
            catch (error) {
                this.logger.error(`❌ Erro ao resolver alerta: ${error.message}`);
                return {
                    success: false,
                    error: error.message,
                };
            }
        });
    }
    getInvoices(params) {
        return __awaiter(this, void 0, void 0, function* () {
            const { subscriptionId } = params;
            this.logger.log(`📋 Obtendo invoices da assinatura: ${subscriptionId}`);
            try {
                const invoices = yield this.billingService.getInvoices(subscriptionId);
                return {
                    success: true,
                    data: invoices,
                    message: `${invoices.length} invoices encontrados! 📋`,
                };
            }
            catch (error) {
                this.logger.error(`❌ Erro ao obter invoices: ${error.message}`);
                return {
                    success: false,
                    error: error.message,
                };
            }
        });
    }
    createPaymentMethod(data) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log('💳 Criando novo método de pagamento...');
            try {
                const paymentMethod = yield this.billingService.createPaymentMethod(data);
                return {
                    success: true,
                    data: paymentMethod,
                    message: 'Método de pagamento criado com sucesso! 💳',
                };
            }
            catch (error) {
                this.logger.error(`❌ Erro ao criar método de pagamento: ${error.message}`);
                return {
                    success: false,
                    error: error.message,
                };
            }
        });
    }
    getCustomerPaymentMethods(query) {
        return __awaiter(this, void 0, void 0, function* () {
            const { customerId } = query;
            this.logger.log(`📋 Listando métodos de pagamento do customer: ${customerId}`);
            try {
                const paymentMethods = yield this.billingService.getCustomerPaymentMethods(customerId);
                return {
                    success: true,
                    data: paymentMethods,
                    message: `${paymentMethods.length} métodos de pagamento encontrados! 💳`,
                };
            }
            catch (error) {
                this.logger.error(`❌ Erro ao listar métodos de pagamento: ${error.message}`);
                return {
                    success: false,
                    error: error.message,
                };
            }
        });
    }
    updatePaymentMethod(params, data) {
        return __awaiter(this, void 0, void 0, function* () {
            const { paymentMethodId } = params;
            this.logger.log(`🔄 Atualizando método de pagamento: ${paymentMethodId}`);
            try {
                const paymentMethod = yield this.billingService.updatePaymentMethod(paymentMethodId, data);
                return {
                    success: true,
                    data: paymentMethod,
                    message: 'Método de pagamento atualizado com sucesso! 🔄',
                };
            }
            catch (error) {
                this.logger.error(`❌ Erro ao atualizar método de pagamento: ${error.message}`);
                return {
                    success: false,
                    error: error.message,
                };
            }
        });
    }
    deletePaymentMethod(params) {
        return __awaiter(this, void 0, void 0, function* () {
            const { paymentMethodId } = params;
            this.logger.log(`🗑️ Removendo método de pagamento: ${paymentMethodId}`);
            try {
                const paymentMethod = yield this.billingService.deletePaymentMethod(paymentMethodId);
                return {
                    success: true,
                    data: paymentMethod,
                    message: 'Método de pagamento removido com sucesso! 🗑️',
                };
            }
            catch (error) {
                this.logger.error(`❌ Erro ao remover método de pagamento: ${error.message}`);
                return {
                    success: false,
                    error: error.message,
                };
            }
        });
    }
    setDefaultPaymentMethod(params) {
        return __awaiter(this, void 0, void 0, function* () {
            const { paymentMethodId } = params;
            this.logger.log(`🎯 Definindo método de pagamento como padrão: ${paymentMethodId}`);
            try {
                const paymentMethod = yield this.billingService.setDefaultPaymentMethod(paymentMethodId);
                return {
                    success: true,
                    data: paymentMethod,
                    message: 'Método de pagamento definido como padrão! 🎯',
                };
            }
            catch (error) {
                this.logger.error(`❌ Erro ao definir método padrão: ${error.message}`);
                return {
                    success: false,
                    error: error.message,
                };
            }
        });
    }
    getDefaultPaymentMethod(query) {
        return __awaiter(this, void 0, void 0, function* () {
            const { customerId } = query;
            this.logger.log(`📊 Obtendo método de pagamento padrão do customer: ${customerId}`);
            try {
                const paymentMethod = yield this.billingService.getDefaultPaymentMethod(customerId);
                return {
                    success: true,
                    data: paymentMethod,
                    message: paymentMethod
                        ? 'Método padrão encontrado! 📊'
                        : 'Nenhum método padrão encontrado',
                };
            }
            catch (error) {
                this.logger.error(`❌ Erro ao obter método padrão: ${error.message}`);
                return {
                    success: false,
                    error: error.message,
                };
            }
        });
    }
    syncPaymentMethodsFromStripe(data) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`🔄 Sincronizando métodos de pagamento do Stripe para customer: ${data.customerId}, workspace: ${data.workspaceId}`);
            try {
                const result = yield this.billingService.syncPaymentMethodsFromStripe(data.customerId, data.workspaceId);
                this.logger.log(`✅ Sincronização concluída: ${result.synced} métodos processados (${result.created} criados, ${result.updated} atualizados)`);
                return {
                    success: true,
                    data: result,
                    message: 'Métodos de pagamento sincronizados com sucesso! 🔄',
                };
            }
            catch (error) {
                this.logger.error(`❌ Erro ao sincronizar métodos de pagamento: ${error.message}`);
                return {
                    success: false,
                    error: error.message,
                };
            }
        });
    }
};
exports.BillingController = BillingController;
__decorate([
    (0, common_1.Post)('subscriptions'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    (0, swagger_1.ApiOperation)({ summary: 'Criar nova assinatura' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Assinatura criada com sucesso' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Dados inválidos' }),
    (0, swagger_1.ApiResponse)({
        status: 404,
        description: 'Workspace ou plano não encontrado',
    }),
    (0, swagger_1.ApiResponse)({ status: 409, description: 'Assinatura já existe' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [dto_1.CreateSubscriptionDto]),
    __metadata("design:returntype", Promise)
], BillingController.prototype, "createSubscription", null);
__decorate([
    (0, common_1.Get)('plans'),
    (0, swagger_1.ApiOperation)({ summary: 'Listar planos disponíveis ou obter plano atual' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Planos obtidos com sucesso' }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [dto_1.BillingQueryDto]),
    __metadata("design:returntype", Promise)
], BillingController.prototype, "getPlans", null);
__decorate([
    (0, common_1.Post)('checkout/sessions'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    (0, swagger_1.ApiOperation)({ summary: 'Criar sessão de checkout do Stripe' }),
    (0, swagger_1.ApiResponse)({
        status: 201,
        description: 'Sessão de checkout criada com sucesso',
    }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Dados inválidos' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [dto_1.CreateCheckoutSessionDto]),
    __metadata("design:returntype", Promise)
], BillingController.prototype, "createCheckoutSession", null);
__decorate([
    (0, common_1.Get)('workspaces/:workspaceId'),
    (0, swagger_1.ApiOperation)({ summary: 'Obter dados completos de billing do workspace' }),
    (0, swagger_1.ApiParam)({ name: 'workspaceId', description: 'ID do workspace' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Dados de billing obtidos com sucesso',
    }),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [dto_1.WorkspaceParamsDto]),
    __metadata("design:returntype", Promise)
], BillingController.prototype, "getWorkspaceBillingData", null);
__decorate([
    (0, common_1.Post)('subscriptions/:subscriptionId/addons'),
    (0, swagger_1.ApiOperation)({ summary: 'Adicionar addons à assinatura' }),
    (0, swagger_1.ApiParam)({ name: 'subscriptionId', description: 'ID da assinatura' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Addons adicionados com sucesso' }),
    __param(0, (0, common_1.Param)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [dto_1.SubscriptionParamsDto,
        dto_1.AddAddonsDto]),
    __metadata("design:returntype", Promise)
], BillingController.prototype, "addAddonsToSubscription", null);
__decorate([
    (0, common_1.Delete)('subscriptions/:subscriptionId'),
    (0, swagger_1.ApiOperation)({ summary: 'Cancelar assinatura' }),
    (0, swagger_1.ApiParam)({ name: 'subscriptionId', description: 'ID da assinatura' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Assinatura cancelada com sucesso' }),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [dto_1.SubscriptionParamsDto]),
    __metadata("design:returntype", Promise)
], BillingController.prototype, "cancelSubscription", null);
__decorate([
    (0, common_1.Get)('workspaces/:workspaceId/service-status'),
    (0, swagger_1.ApiOperation)({ summary: 'Obter status do serviço do workspace' }),
    (0, swagger_1.ApiParam)({ name: 'workspaceId', description: 'ID do workspace' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Status do serviço obtido com sucesso',
    }),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [dto_1.WorkspaceParamsDto]),
    __metadata("design:returntype", Promise)
], BillingController.prototype, "getServiceStatus", null);
__decorate([
    (0, common_1.Post)('workspaces/:workspaceId/reactivate'),
    (0, swagger_1.ApiOperation)({ summary: 'Reativar serviços do workspace' }),
    (0, swagger_1.ApiParam)({ name: 'workspaceId', description: 'ID do workspace' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Serviços reativados com sucesso' }),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [dto_1.WorkspaceParamsDto]),
    __metadata("design:returntype", Promise)
], BillingController.prototype, "reactivateServices", null);
__decorate([
    (0, common_1.Post)('customer-portal/sessions'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    (0, swagger_1.ApiOperation)({ summary: 'Criar sessão do Customer Portal do Stripe' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Sessão criada com sucesso' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Dados inválidos' }),
    (0, swagger_1.ApiResponse)({
        status: 404,
        description: 'Workspace ou assinatura não encontrada',
    }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BillingController.prototype, "createCustomerPortalSession", null);
__decorate([
    (0, common_1.Post)('webhooks/stripe'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Processar webhook do Stripe' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Webhook processado com sucesso' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Headers)('stripe-signature')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], BillingController.prototype, "handleStripeWebhook", null);
__decorate([
    (0, common_1.Get)('workspaces/:workspaceId/alerts'),
    (0, swagger_1.ApiOperation)({ summary: 'Listar alertas de billing do workspace' }),
    (0, swagger_1.ApiParam)({ name: 'workspaceId', description: 'ID do workspace' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Alertas obtidos com sucesso' }),
    __param(0, (0, common_1.Param)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [dto_1.WorkspaceParamsDto,
        dto_1.AlertsQueryDto]),
    __metadata("design:returntype", Promise)
], BillingController.prototype, "getBillingAlerts", null);
__decorate([
    (0, common_1.Put)('alerts/:alertId/resolve'),
    (0, swagger_1.ApiOperation)({ summary: 'Marcar alerta como resolvido' }),
    (0, swagger_1.ApiParam)({ name: 'alertId', description: 'ID do alerta' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Alerta marcado como resolvido' }),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [dto_1.ResolveAlertParamsDto]),
    __metadata("design:returntype", Promise)
], BillingController.prototype, "resolveAlert", null);
__decorate([
    (0, common_1.Get)('subscriptions/:subscriptionId/invoices'),
    (0, swagger_1.ApiOperation)({ summary: 'Obter invoices da assinatura' }),
    (0, swagger_1.ApiParam)({ name: 'subscriptionId', description: 'ID da assinatura' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Invoices obtidos com sucesso' }),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [dto_1.SubscriptionParamsDto]),
    __metadata("design:returntype", Promise)
], BillingController.prototype, "getInvoices", null);
__decorate([
    (0, common_1.Post)('payment-methods'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    (0, swagger_1.ApiOperation)({ summary: 'Criar novo método de pagamento' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Método de pagamento criado com sucesso' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Dados inválidos' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Customer não encontrado' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [dto_1.CreatePaymentMethodDto]),
    __metadata("design:returntype", Promise)
], BillingController.prototype, "createPaymentMethod", null);
__decorate([
    (0, common_1.Get)('payment-methods'),
    (0, swagger_1.ApiOperation)({ summary: 'Listar métodos de pagamento do customer' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Métodos de pagamento obtidos com sucesso' }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [dto_1.CustomerPaymentMethodsQueryDto]),
    __metadata("design:returntype", Promise)
], BillingController.prototype, "getCustomerPaymentMethods", null);
__decorate([
    (0, common_1.Put)('payment-methods/:paymentMethodId'),
    (0, swagger_1.ApiOperation)({ summary: 'Atualizar método de pagamento' }),
    (0, swagger_1.ApiParam)({ name: 'paymentMethodId', description: 'ID do método de pagamento' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Método de pagamento atualizado com sucesso' }),
    __param(0, (0, common_1.Param)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [dto_1.PaymentMethodParamsDto,
        dto_1.UpdatePaymentMethodDto]),
    __metadata("design:returntype", Promise)
], BillingController.prototype, "updatePaymentMethod", null);
__decorate([
    (0, common_1.Delete)('payment-methods/:paymentMethodId'),
    (0, swagger_1.ApiOperation)({ summary: 'Remover método de pagamento' }),
    (0, swagger_1.ApiParam)({ name: 'paymentMethodId', description: 'ID do método de pagamento' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Método de pagamento removido com sucesso' }),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [dto_1.PaymentMethodParamsDto]),
    __metadata("design:returntype", Promise)
], BillingController.prototype, "deletePaymentMethod", null);
__decorate([
    (0, common_1.Put)('payment-methods/:paymentMethodId/set-default'),
    (0, swagger_1.ApiOperation)({ summary: 'Definir método de pagamento como padrão' }),
    (0, swagger_1.ApiParam)({ name: 'paymentMethodId', description: 'ID do método de pagamento' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Método de pagamento definido como padrão' }),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [dto_1.PaymentMethodParamsDto]),
    __metadata("design:returntype", Promise)
], BillingController.prototype, "setDefaultPaymentMethod", null);
__decorate([
    (0, common_1.Get)('payment-methods/default'),
    (0, swagger_1.ApiOperation)({ summary: 'Obter método de pagamento padrão do customer' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Método padrão obtido com sucesso' }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [dto_1.CustomerPaymentMethodsQueryDto]),
    __metadata("design:returntype", Promise)
], BillingController.prototype, "getDefaultPaymentMethod", null);
__decorate([
    (0, common_1.Post)('payment-methods/sync'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Sincronizar métodos de pagamento do Stripe com o banco de dados' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Métodos de pagamento sincronizados com sucesso' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Dados inválidos' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Customer não encontrado' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BillingController.prototype, "syncPaymentMethodsFromStripe", null);
exports.BillingController = BillingController = BillingController_1 = __decorate([
    (0, swagger_1.ApiTags)('billing'),
    (0, common_1.Controller)('billing'),
    (0, common_1.UsePipes)(new common_1.ValidationPipe({ transform: true, whitelist: true })),
    (0, common_1.UseFilters)(billing_exception_filter_1.BillingExceptionFilter),
    __metadata("design:paramtypes", [billing_service_1.BillingService,
        prisma_service_1.PrismaService,
        config_1.ConfigService])
], BillingController);
//# sourceMappingURL=billing.controller.js.map