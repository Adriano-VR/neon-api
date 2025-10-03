import { RequestMethod, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { verifyEnvVariables } from './config/envirotment-check';

async function bootstrap() {
  console.log('🚀 Iniciando servidor NestJS...');

  verifyEnvVariables();

  // 🛡️ Configurar tratamento global de erros para evitar crashes
  process.on('uncaughtException', (error) => {
    console.error('🚨 UNCAUGHT EXCEPTION detectada:', {
      message: error.message,
      stack: error.stack,
      timestamp: new Date().toISOString(),
    });

    // Verificar se é um erro do Baileys/WhatsApp
    const errorMessage = error.message?.toLowerCase() || '';
    const isBaileysError =
      errorMessage.includes('baileys') ||
      errorMessage.includes('whatsapp') ||
      errorMessage.includes('connection') ||
      errorMessage.includes('socket') ||
      errorMessage.includes('stream') ||
      errorMessage.includes('qr') ||
      errorMessage.includes('auth');

    if (isBaileysError) {
      console.warn(
        '🛡️ Erro do Baileys/WhatsApp capturado - Aplicação não será derrubada',
      );
      return; // Não derruba a aplicação para erros do Baileys
    }

    // Para outros erros críticos, log e continua
    console.error('❌ Erro crítico não relacionado ao Baileys:', error);
  });

  process.on('unhandledRejection', (reason, promise) => {
    console.error('🚨 UNHANDLED REJECTION detectada:', {
      reason: reason instanceof Error ? reason.message : String(reason),
      stack: reason instanceof Error ? reason.stack : undefined,
      timestamp: new Date().toISOString(),
    });

    // Verificar se é um erro do Baileys/WhatsApp
    const errorMessage = (
      reason instanceof Error ? reason.message : String(reason)
    ).toLowerCase();
    const isBaileysError =
      errorMessage.includes('baileys') ||
      errorMessage.includes('whatsapp') ||
      errorMessage.includes('connection') ||
      errorMessage.includes('socket') ||
      errorMessage.includes('stream') ||
      errorMessage.includes('qr') ||
      errorMessage.includes('auth');

    if (isBaileysError) {
      console.warn(
        '🛡️ Promise rejection do Baileys/WhatsApp capturada - Aplicação não será derrubada',
      );
      return; // Não derruba a aplicação para rejeições do Baileys
    }

    console.log(errorMessage);
    // Para outras rejeições críticas, log e continua
    console.error(
      '❌ Promise rejection crítica não relacionada ao Baileys:',
      reason,
    );
  });

  // Configurar limite de memória
  const maxOldSpaceSize = process.env.NODE_OPTIONS?.includes(
    '--max-old-space-size',
  )
    ? parseInt(process.env.NODE_OPTIONS.split('=')[1])
    : 1536;

  console.log(`💾 Limite de memória configurado: ${maxOldSpaceSize}MB`);

  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn', 'log'], // Reduzir logs para economizar memória
  });

  // Prefixo global aplicado apenas para módulos fora de auth
  app.setGlobalPrefix('api', {
    exclude: [
      { path: '', method: RequestMethod.GET },
      { path: 'auth', method: RequestMethod.ALL },
      { path: 'auth/*', method: RequestMethod.ALL },
      { path: 'health', method: RequestMethod.GET },
      { path: 'docs', method: RequestMethod.ALL },
      { path: 'docs/*', method: RequestMethod.ALL },
      { path: 'mcp-servers/public', method: RequestMethod.ALL },
    ],
  });

  // Configuração global de validação
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: false,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Configuração de CORS otimizada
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

  // Middleware para capturar raw body nos webhooks do Stripe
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
    } else {
      next();
    }
  });

  // Interceptor global para logs (otimizado)
  app.useGlobalInterceptors(new LoggingInterceptor());

  // Redirecionamento de /api/docs para /docs
  app.use('/api/docs', (req, res) => {
    res.redirect('/docs');
  });

  // Configuração do Swagger (apenas em desenvolvimento)
  if (process.env.NODE_ENV !== 'production') {
    const config = new DocumentBuilder()
      .setTitle('Supersquad API')
      .setDescription('API completa do sistema Supersquad')
      .setVersion('1.0')
      .addTag('auth', 'Autenticação e autorização')
      .addTag('profile', 'Gerenciamento de perfis de usuários')
      .addBearerAuth(
        {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          name: 'JWT',
          description: 'Enter JWT token',
          in: 'header',
        },
        'JWT-auth',
      )
      .build();

    const document = SwaggerModule.createDocument(app, config);

    SwaggerModule.setup('docs', app, document, {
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

  await app.listen(port, '0.0.0.0'); // Especificar host para Fly.io

  console.log('🎉 Servidor iniciado com sucesso!');
  console.log(`📡 Servidor rodando em: http://0.0.0.0:${port}`);
  console.log(`🔗 API disponível em: http://0.0.0.0:${port}/auth`);
  if (process.env.NODE_ENV !== 'production') {
    console.log(`📚 Documentação disponível em: http://0.0.0.0:${port}/docs`);
  }
}

void bootstrap();
