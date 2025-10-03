"use strict";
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
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const swagger_1 = require("@nestjs/swagger");
const app_module_1 = require("./app.module");
const logging_interceptor_1 = require("./common/interceptors/logging.interceptor");
const envirotment_check_1 = require("./config/envirotment-check");
function bootstrap() {
    return __awaiter(this, void 0, void 0, function* () {
        var _a;
        console.log('🚀 Iniciando servidor NestJS...');
        (0, envirotment_check_1.verifyEnvVariables)();
        process.on('uncaughtException', (error) => {
            var _a;
            console.error('🚨 UNCAUGHT EXCEPTION detectada:', {
                message: error.message,
                stack: error.stack,
                timestamp: new Date().toISOString(),
            });
            const errorMessage = ((_a = error.message) === null || _a === void 0 ? void 0 : _a.toLowerCase()) || '';
            const isBaileysError = errorMessage.includes('baileys') ||
                errorMessage.includes('whatsapp') ||
                errorMessage.includes('connection') ||
                errorMessage.includes('socket') ||
                errorMessage.includes('stream') ||
                errorMessage.includes('qr') ||
                errorMessage.includes('auth');
            if (isBaileysError) {
                console.warn('🛡️ Erro do Baileys/WhatsApp capturado - Aplicação não será derrubada');
                return;
            }
            console.error('❌ Erro crítico não relacionado ao Baileys:', error);
        });
        process.on('unhandledRejection', (reason, promise) => {
            console.error('🚨 UNHANDLED REJECTION detectada:', {
                reason: reason instanceof Error ? reason.message : String(reason),
                stack: reason instanceof Error ? reason.stack : undefined,
                timestamp: new Date().toISOString(),
            });
            const errorMessage = (reason instanceof Error ? reason.message : String(reason)).toLowerCase();
            const isBaileysError = errorMessage.includes('baileys') ||
                errorMessage.includes('whatsapp') ||
                errorMessage.includes('connection') ||
                errorMessage.includes('socket') ||
                errorMessage.includes('stream') ||
                errorMessage.includes('qr') ||
                errorMessage.includes('auth');
            if (isBaileysError) {
                console.warn('🛡️ Promise rejection do Baileys/WhatsApp capturada - Aplicação não será derrubada');
                return;
            }
            console.log(errorMessage);
            console.error('❌ Promise rejection crítica não relacionada ao Baileys:', reason);
        });
        const maxOldSpaceSize = ((_a = process.env.NODE_OPTIONS) === null || _a === void 0 ? void 0 : _a.includes('--max-old-space-size'))
            ? parseInt(process.env.NODE_OPTIONS.split('=')[1])
            : 1536;
        console.log(`💾 Limite de memória configurado: ${maxOldSpaceSize}MB`);
        const app = yield core_1.NestFactory.create(app_module_1.AppModule, {
            logger: ['error', 'warn', 'log'],
        });
        app.setGlobalPrefix('api', {
            exclude: [
                { path: '', method: common_1.RequestMethod.GET },
                { path: 'auth', method: common_1.RequestMethod.ALL },
                { path: 'auth/*', method: common_1.RequestMethod.ALL },
                { path: 'health', method: common_1.RequestMethod.GET },
                { path: 'docs', method: common_1.RequestMethod.ALL },
                { path: 'docs/*', method: common_1.RequestMethod.ALL },
                { path: 'mcp-servers/public', method: common_1.RequestMethod.ALL },
            ],
        });
        app.useGlobalPipes(new common_1.ValidationPipe({
            whitelist: true,
            forbidNonWhitelisted: false,
            transform: true,
            transformOptions: {
                enableImplicitConversion: true,
            },
        }));
        const allowedOrigins = [
            'http://localhost:3000',
            'http://localhost:3001',
            'http://localhost:3002',
            'http://localhost:3003',
            'http://localhost:3004',
            'https://methodically-insipient-georgeanna.ngrok-free.dev',
            'https://supersquad-frontend.vercel.app',
            'https://supersquad.vercel.app',
            'https://supersquad.app',
            'https://www.supersquad.app',
            'https://supersquad-backend.fly.dev',
        ];
        app.enableCors({
            origin: allowedOrigins,
            credentials: true,
            methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
            allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'token'],
        });
        app.use('/api/billing/webhooks/stripe', (req, res, next) => {
            if (req.readable) {
                let data = '';
                req.setEncoding('utf8');
                req.on('data', (chunk) => {
                    data += chunk;
                });
                req.on('end', () => {
                    req.rawBody = data;
                    next();
                });
            }
            else {
                next();
            }
        });
        app.useGlobalInterceptors(new logging_interceptor_1.LoggingInterceptor());
        app.use('/api/docs', (req, res) => {
            res.redirect('/docs');
        });
        if (process.env.NODE_ENV !== 'production') {
            const config = new swagger_1.DocumentBuilder()
                .setTitle('Supersquad API')
                .setDescription('API completa do sistema Supersquad')
                .setVersion('1.0')
                .addTag('auth', 'Autenticação e autorização')
                .addTag('profile', 'Gerenciamento de perfis de usuários')
                .addBearerAuth({
                type: 'http',
                scheme: 'bearer',
                bearerFormat: 'JWT',
                name: 'JWT',
                description: 'Enter JWT token',
                in: 'header',
            }, 'JWT-auth')
                .build();
            const document = swagger_1.SwaggerModule.createDocument(app, config);
            swagger_1.SwaggerModule.setup('docs', app, document, {
                swaggerOptions: {
                    persistAuthorization: true,
                },
                customSiteTitle: 'Supersquad API Documentation',
                jsonDocumentUrl: 'docs-json',
            });
        }
        const port = process.env.PORT || 3000;
        console.log('🔧 Configurações aplicadas:');
        console.log('✅ Validação global ativada');
        console.log('✅ CORS configurado');
        console.log('🌐 Porta:', port);
        yield app.listen(port, '0.0.0.0');
        console.log('🎉 Servidor iniciado com sucesso!');
        console.log(`📡 Servidor rodando em: http://0.0.0.0:${port}`);
        console.log(`🔗 API disponível em: http://0.0.0.0:${port}/auth`);
        if (process.env.NODE_ENV !== 'production') {
            console.log(`📚 Documentação disponível em: http://0.0.0.0:${port}/docs`);
        }
    });
}
void bootstrap();
//# sourceMappingURL=main.js.map