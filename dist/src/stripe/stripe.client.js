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
Object.defineProperty(exports, "__esModule", { value: true });
exports.StripeClient = void 0;
const common_1 = require("@nestjs/common");
const stripe_1 = require("stripe");
let StripeClient = class StripeClient {
    constructor() {
        if (!process.env.STRIPE_SECRET_KEY || !process.env.STRIPE_WEBHOOK_SECRET) {
            throw new Error('STRIPE_SECRET_KEY e STRIPE_WEBHOOK_SECRET são obrigatórios');
        }
        this.stripe = new stripe_1.default(process.env.STRIPE_SECRET_KEY, {
            apiVersion: '2025-07-30.basil',
            appInfo: {
                name: 'Supersquad Backend',
                version: '1.0.0',
            },
            typescript: true,
        });
    }
    getClient() {
        return this.stripe;
    }
};
exports.StripeClient = StripeClient;
exports.StripeClient = StripeClient = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], StripeClient);
//# sourceMappingURL=stripe.client.js.map