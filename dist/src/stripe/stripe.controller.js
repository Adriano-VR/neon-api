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
Object.defineProperty(exports, "__esModule", { value: true });
exports.StripeController = void 0;
const common_1 = require("@nestjs/common");
const stripe_service_1 = require("./stripe.service");
let StripeController = class StripeController {
    constructor(stripeService) {
        this.stripeService = stripeService;
    }
    getCustomers(userId) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.stripeService.getStripeCustomers(userId);
        });
    }
    getCustomer(id) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.stripeService.getStripeCustomer(id);
        });
    }
    getCustomerByStripeId(stripeId) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.stripeService.getStripeCustomerByStripeId(stripeId);
        });
    }
    createCustomer(data) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.stripeService.createStripeCustomer(data);
        });
    }
    updateCustomer(id, data) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.stripeService.updateStripeCustomer(id, data);
        });
    }
    updateCustomerByStripeId(stripeId, data) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.stripeService.updateStripeCustomerByStripeId(stripeId, data);
        });
    }
    deleteCustomer(id) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.stripeService.deleteStripeCustomer(id);
        });
    }
    getSubscriptions(customerId) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.stripeService.getStripeSubscriptions(customerId);
        });
    }
    getSubscription(id) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.stripeService.getStripeSubscription(id);
        });
    }
    getSubscriptionByStripeId(stripeId) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.stripeService.getStripeSubscriptionByStripeId(stripeId);
        });
    }
    createSubscription(data) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.stripeService.createStripeSubscription(data);
        });
    }
    updateSubscription(id, data) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.stripeService.updateStripeSubscription(id, data);
        });
    }
    deleteSubscription(id) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.stripeService.deleteStripeSubscription(id);
        });
    }
    cancelSubscription(id, data) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            return this.stripeService.cancelSubscription(id, (_a = data.cancelAtPeriodEnd) !== null && _a !== void 0 ? _a : true);
        });
    }
    getInvoices(customerId, subscriptionId) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.stripeService.getStripeInvoices(customerId, subscriptionId);
        });
    }
    getInvoice(id) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.stripeService.getStripeInvoice(id);
        });
    }
    getInvoiceByStripeId(stripeId) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.stripeService.getStripeInvoiceByStripeId(stripeId);
        });
    }
    createInvoice(data) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.stripeService.createStripeInvoice(data);
        });
    }
    updateInvoice(id, data) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.stripeService.updateStripeInvoice(id, data);
        });
    }
    deleteInvoice(id) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.stripeService.deleteStripeInvoice(id);
        });
    }
    getPaymentMethods(customerId) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.stripeService.getStripePaymentMethods(customerId);
        });
    }
    getPaymentMethod(id) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.stripeService.getStripePaymentMethod(id);
        });
    }
    getPaymentMethodByStripeId(stripeId) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.stripeService.getStripePaymentMethodByStripeId(stripeId);
        });
    }
    createPaymentMethod(data) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.stripeService.createStripePaymentMethod(data);
        });
    }
    updatePaymentMethod(id, data) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.stripeService.updateStripePaymentMethod(id, data);
        });
    }
    deletePaymentMethod(id) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.stripeService.deleteStripePaymentMethod(id);
        });
    }
};
exports.StripeController = StripeController;
__decorate([
    (0, common_1.Get)('customers'),
    __param(0, (0, common_1.Query)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], StripeController.prototype, "getCustomers", null);
__decorate([
    (0, common_1.Get)('customers/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], StripeController.prototype, "getCustomer", null);
__decorate([
    (0, common_1.Get)('customers/stripe/:stripeId'),
    __param(0, (0, common_1.Param)('stripeId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], StripeController.prototype, "getCustomerByStripeId", null);
__decorate([
    (0, common_1.Post)('customers'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], StripeController.prototype, "createCustomer", null);
__decorate([
    (0, common_1.Put)('customers/:id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], StripeController.prototype, "updateCustomer", null);
__decorate([
    (0, common_1.Put)('customers/stripe/:stripeId'),
    __param(0, (0, common_1.Param)('stripeId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], StripeController.prototype, "updateCustomerByStripeId", null);
__decorate([
    (0, common_1.Delete)('customers/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], StripeController.prototype, "deleteCustomer", null);
__decorate([
    (0, common_1.Get)('subscriptions'),
    __param(0, (0, common_1.Query)('customerId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], StripeController.prototype, "getSubscriptions", null);
__decorate([
    (0, common_1.Get)('subscriptions/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], StripeController.prototype, "getSubscription", null);
__decorate([
    (0, common_1.Get)('subscriptions/stripe/:stripeId'),
    __param(0, (0, common_1.Param)('stripeId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], StripeController.prototype, "getSubscriptionByStripeId", null);
__decorate([
    (0, common_1.Post)('subscriptions'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], StripeController.prototype, "createSubscription", null);
__decorate([
    (0, common_1.Put)('subscriptions/:id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], StripeController.prototype, "updateSubscription", null);
__decorate([
    (0, common_1.Delete)('subscriptions/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], StripeController.prototype, "deleteSubscription", null);
__decorate([
    (0, common_1.Post)('subscriptions/:id/cancel'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], StripeController.prototype, "cancelSubscription", null);
__decorate([
    (0, common_1.Get)('invoices'),
    __param(0, (0, common_1.Query)('customerId')),
    __param(1, (0, common_1.Query)('subscriptionId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], StripeController.prototype, "getInvoices", null);
__decorate([
    (0, common_1.Get)('invoices/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], StripeController.prototype, "getInvoice", null);
__decorate([
    (0, common_1.Get)('invoices/stripe/:stripeId'),
    __param(0, (0, common_1.Param)('stripeId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], StripeController.prototype, "getInvoiceByStripeId", null);
__decorate([
    (0, common_1.Post)('invoices'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], StripeController.prototype, "createInvoice", null);
__decorate([
    (0, common_1.Put)('invoices/:id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], StripeController.prototype, "updateInvoice", null);
__decorate([
    (0, common_1.Delete)('invoices/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], StripeController.prototype, "deleteInvoice", null);
__decorate([
    (0, common_1.Get)('payment-methods'),
    __param(0, (0, common_1.Query)('customerId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], StripeController.prototype, "getPaymentMethods", null);
__decorate([
    (0, common_1.Get)('payment-methods/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], StripeController.prototype, "getPaymentMethod", null);
__decorate([
    (0, common_1.Get)('payment-methods/stripe/:stripeId'),
    __param(0, (0, common_1.Param)('stripeId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], StripeController.prototype, "getPaymentMethodByStripeId", null);
__decorate([
    (0, common_1.Post)('payment-methods'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], StripeController.prototype, "createPaymentMethod", null);
__decorate([
    (0, common_1.Put)('payment-methods/:id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], StripeController.prototype, "updatePaymentMethod", null);
__decorate([
    (0, common_1.Delete)('payment-methods/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], StripeController.prototype, "deletePaymentMethod", null);
exports.StripeController = StripeController = __decorate([
    (0, common_1.Controller)('stripe'),
    __metadata("design:paramtypes", [stripe_service_1.StripeService])
], StripeController);
//# sourceMappingURL=stripe.controller.js.map