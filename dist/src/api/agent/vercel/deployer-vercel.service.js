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
exports.DeployerVercelService = void 0;
const common_1 = require("@nestjs/common");
const colors = {
    blue: '\x1b[34m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    red: '\x1b[31m',
    reset: '\x1b[0m',
    bold: '\x1b[1m',
    cyan: '\x1b[36m',
    magenta: '\x1b[35m',
    white: '\x1b[37m',
    gray: '\x1b[90m',
    lightRed: '\x1b[91m',
    lightGreen: '\x1b[92m',
    lightYellow: '\x1b[93m',
    lightBlue: '\x1b[94m',
    lightMagenta: '\x1b[95m',
    lightCyan: '\x1b[96m',
    lightGray: '\x1b[97m',
    lightWhite: '\x1b[98m',
    lightBlack: '\x1b[99m',
};
let DeployerVercelService = class DeployerVercelService {
    constructor() { }
    deployerWebhookVercel(body) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log(`${colors.bold}${colors.cyan}🚀 DeployerVercelService - Webhook Recebido${colors.reset}`);
            console.log(`${colors.gray}Evento: ${colors.white}${body.type}${colors.reset}`);
            console.log(`${colors.gray}ID: ${colors.white}${body.id}${colors.reset}`);
            console.log(`${colors.gray}Timestamp: ${colors.white}${new Date(body.createdAt).toISOString()}${colors.reset}`);
            if (body.region) {
                console.log(`${colors.gray}Região: ${colors.white}${body.region}${colors.reset}`);
            }
            switch (body.type) {
                case 'deployment.created':
                    return this.handleDeploymentCreated(body);
                case 'deployment.ready':
                    return this.handleDeploymentReady(body);
                case 'deployment.succeeded':
                    return this.handleDeploymentSucceeded(body);
                case 'deployment.error':
                    return this.handleDeploymentError(body);
                case 'deployment.canceled':
                    return this.handleDeploymentCanceled(body);
                case 'deployment.promoted':
                    return this.handleDeploymentPromoted(body);
                case 'deployment.cleanup':
                    return this.handleDeploymentCleanup(body);
                case 'deployment.check-rerequested':
                    return this.handleDeploymentCheckRerequested(body);
                default:
                    console.log(`${colors.yellow}⚠️  Tipo de evento não tratado: ${body.type}${colors.reset}`);
                    return {
                        message: 'Evento recebido mas não processado',
                        type: body.type
                    };
            }
        });
    }
    handleDeploymentCreated(body) {
        console.log(`${colors.bold}${colors.blue}📦 DEPLOYMENT CREATED${colors.reset}`);
        console.log(`${colors.cyan}┌─ Informações do Deploy${colors.reset}`);
        console.log(`${colors.cyan}├─ ID: ${colors.white}${body.payload.deployment.id}${colors.reset}`);
        console.log(`${colors.cyan}├─ Nome: ${colors.white}${body.payload.deployment.name || 'N/A'}${colors.reset}`);
        console.log(`${colors.cyan}├─ URL: ${colors.white}${body.payload.deployment.url || 'N/A'}${colors.reset}`);
        console.log(`${colors.cyan}├─ Status: ${colors.yellow}${body.payload.deployment.status || 'N/A'}${colors.reset}`);
        console.log(`${colors.cyan}├─ Target: ${colors.white}${body.payload.target}${colors.reset}`);
        console.log(`${colors.cyan}├─ Regiões: ${colors.white}${body.payload.regions.join(', ')}${colors.reset}`);
        console.log(`${colors.cyan}└─ Plano: ${colors.green}${body.payload.plan}${colors.reset}`);
        console.log(`${colors.cyan}┌─ Informações do Projeto${colors.reset}`);
        console.log(`${colors.cyan}├─ Projeto ID: ${colors.white}${body.payload.project.id}${colors.reset}`);
        console.log(`${colors.cyan}├─ Nome: ${colors.white}${body.payload.project.name || 'N/A'}${colors.reset}`);
        console.log(`${colors.cyan}├─ Framework: ${colors.white}${body.payload.project.framework || 'N/A'}${colors.reset}`);
        console.log(`${colors.cyan}└─ Alias: ${colors.white}${body.payload.alias.join(', ') || 'Nenhum'}${colors.reset}`);
        return {
            message: 'Deployment criado com sucesso',
            deploymentId: body.payload.deployment.id,
            status: 'created'
        };
    }
    handleDeploymentReady(body) {
        console.log(`${colors.bold}${colors.green}✅ DEPLOYMENT READY${colors.reset}`);
        console.log(`${colors.green}┌─ Deploy Pronto para Uso${colors.reset}`);
        console.log(`${colors.green}├─ ID: ${colors.white}${body.payload.deployment.id}${colors.reset}`);
        console.log(`${colors.green}├─ URL: ${colors.white}${body.payload.deployment.url || 'N/A'}${colors.reset}`);
        console.log(`${colors.green}├─ Status: ${colors.lightGreen}${body.payload.deployment.status || 'N/A'}${colors.reset}`);
        console.log(`${colors.green}├─ Ready State: ${colors.lightGreen}${body.payload.deployment.readyState || 'N/A'}${colors.reset}`);
        console.log(`${colors.green}└─ Projeto: ${colors.white}${body.payload.project.name || body.payload.project.id}${colors.reset}`);
        return {
            message: 'Deployment pronto para uso',
            deploymentId: body.payload.deployment.id,
            status: 'ready'
        };
    }
    handleDeploymentSucceeded(body) {
        console.log(`${colors.bold}${colors.lightGreen}🎉 DEPLOYMENT SUCCEEDED${colors.reset}`);
        console.log(`${colors.lightGreen}┌─ Deploy Concluído com Sucesso${colors.reset}`);
        console.log(`${colors.lightGreen}├─ ID: ${colors.white}${body.payload.deployment.id}${colors.reset}`);
        console.log(`${colors.lightGreen}├─ URL: ${colors.white}${body.payload.deployment.url || 'N/A'}${colors.reset}`);
        console.log(`${colors.lightGreen}├─ Status: ${colors.green}${body.payload.deployment.status || 'N/A'}${colors.reset}`);
        console.log(`${colors.lightGreen}├─ Ready State: ${colors.green}${body.payload.deployment.readyState || 'N/A'}${colors.reset}`);
        console.log(`${colors.lightGreen}├─ Target: ${colors.white}${body.payload.target}${colors.reset}`);
        console.log(`${colors.lightGreen}└─ Projeto: ${colors.white}${body.payload.project.name || body.payload.project.id}${colors.reset}`);
        return {
            message: 'Deployment concluído com sucesso',
            deploymentId: body.payload.deployment.id,
            status: 'succeeded'
        };
    }
    handleDeploymentError(body) {
        console.log(`${colors.bold}${colors.red}❌ DEPLOYMENT ERROR${colors.reset}`);
        console.log(`${colors.red}┌─ Erro no Deploy${colors.reset}`);
        console.log(`${colors.red}├─ ID: ${colors.white}${body.payload.deployment.id}${colors.reset}`);
        console.log(`${colors.red}├─ Status: ${colors.lightRed}${body.payload.deployment.status || 'N/A'}${colors.reset}`);
        console.log(`${colors.red}├─ Código do Erro: ${colors.lightRed}${body.payload.deployment.errorCode || 'N/A'}${colors.reset}`);
        console.log(`${colors.red}├─ Mensagem: ${colors.lightRed}${body.payload.deployment.errorMessage || 'N/A'}${colors.reset}`);
        console.log(`${colors.red}├─ Etapa: ${colors.lightRed}${body.payload.deployment.errorStep || 'N/A'}${colors.reset}`);
        if (body.payload.deployment.errorLink) {
            console.log(`${colors.red}└─ Link do Erro: ${colors.lightRed}${body.payload.deployment.errorLink}${colors.reset}`);
        }
        else {
            console.log(`${colors.red}└─ Projeto: ${colors.white}${body.payload.project.name || body.payload.project.id}${colors.reset}`);
        }
        return {
            message: 'Erro no deployment',
            deploymentId: body.payload.deployment.id,
            status: 'error',
            error: {
                code: body.payload.deployment.errorCode,
                message: body.payload.deployment.errorMessage,
                step: body.payload.deployment.errorStep,
                link: body.payload.deployment.errorLink
            }
        };
    }
    handleDeploymentCanceled(body) {
        console.log(`${colors.bold}${colors.yellow}⏹️  DEPLOYMENT CANCELED${colors.reset}`);
        console.log(`${colors.yellow}┌─ Deploy Cancelado${colors.reset}`);
        console.log(`${colors.yellow}├─ ID: ${colors.white}${body.payload.deployment.id}${colors.reset}`);
        console.log(`${colors.yellow}├─ Status: ${colors.lightYellow}${body.payload.deployment.status || 'N/A'}${colors.reset}`);
        console.log(`${colors.yellow}├─ Target: ${colors.white}${body.payload.target}${colors.reset}`);
        console.log(`${colors.yellow}└─ Projeto: ${colors.white}${body.payload.project.name || body.payload.project.id}${colors.reset}`);
        return {
            message: 'Deployment cancelado',
            deploymentId: body.payload.deployment.id,
            status: 'canceled'
        };
    }
    handleDeploymentPromoted(body) {
        console.log(`${colors.bold}${colors.magenta}🚀 DEPLOYMENT PROMOTED${colors.reset}`);
        console.log(`${colors.magenta}┌─ Deploy Promovido${colors.reset}`);
        console.log(`${colors.magenta}├─ ID: ${colors.white}${body.payload.deployment.id}${colors.reset}`);
        console.log(`${colors.magenta}├─ URL: ${colors.white}${body.payload.deployment.url || 'N/A'}${colors.reset}`);
        console.log(`${colors.magenta}├─ Status: ${colors.lightMagenta}${body.payload.deployment.status || 'N/A'}${colors.reset}`);
        console.log(`${colors.magenta}├─ Target: ${colors.white}${body.payload.target}${colors.reset}`);
        console.log(`${colors.magenta}└─ Projeto: ${colors.white}${body.payload.project.name || body.payload.project.id}${colors.reset}`);
        return {
            message: 'Deployment promovido',
            deploymentId: body.payload.deployment.id,
            status: 'promoted'
        };
    }
    handleDeploymentCleanup(body) {
        console.log(`${colors.bold}${colors.gray}🧹 DEPLOYMENT CLEANUP${colors.reset}`);
        console.log(`${colors.gray}┌─ Limpeza do Deploy${colors.reset}`);
        console.log(`${colors.gray}├─ ID: ${colors.white}${body.payload.deployment.id}${colors.reset}`);
        console.log(`${colors.gray}├─ Status: ${colors.lightGray}${body.payload.deployment.status || 'N/A'}${colors.reset}`);
        console.log(`${colors.gray}├─ Target: ${colors.white}${body.payload.target}${colors.reset}`);
        console.log(`${colors.gray}└─ Projeto: ${colors.white}${body.payload.project.name || body.payload.project.id}${colors.reset}`);
        return {
            message: 'Limpeza do deployment',
            deploymentId: body.payload.deployment.id,
            status: 'cleanup'
        };
    }
    handleDeploymentCheckRerequested(body) {
        console.log(`${colors.bold}${colors.cyan}🔄 DEPLOYMENT CHECK REREQUESTED${colors.reset}`);
        console.log(`${colors.cyan}┌─ Verificação de Deploy Re-solicitada${colors.reset}`);
        console.log(`${colors.cyan}├─ ID: ${colors.white}${body.payload.deployment.id}${colors.reset}`);
        console.log(`${colors.cyan}├─ Status: ${colors.lightCyan}${body.payload.deployment.status || 'N/A'}${colors.reset}`);
        console.log(`${colors.cyan}├─ Target: ${colors.white}${body.payload.target}${colors.reset}`);
        console.log(`${colors.cyan}└─ Projeto: ${colors.white}${body.payload.project.name || body.payload.project.id}${colors.reset}`);
        return {
            message: 'Verificação de deploy re-solicitada',
            deploymentId: body.payload.deployment.id,
            status: 'check-rerequested'
        };
    }
};
exports.DeployerVercelService = DeployerVercelService;
exports.DeployerVercelService = DeployerVercelService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], DeployerVercelService);
//# sourceMappingURL=deployer-vercel.service.js.map