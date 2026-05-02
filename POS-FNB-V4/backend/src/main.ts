import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  // Security headers — DEV: tắt CSP để Swagger UI hoạt động
  // PROD (SWAGGER_ENABLED=false): bật full Helmet CSP
  const isProd = configService.get<string>('NODE_ENV') === 'production';
  app.use(
    helmet({
      contentSecurityPolicy: isProd ? undefined : false,
      crossOriginEmbedderPolicy: false,
    }),
  );

  // CORS — chỉ cho phép domain Apps Script Google
  const corsOrigins = configService
    .get<string>('CORS_ORIGINS', 'https://script.google.com')
    .split(',')
    .map((s) => s.trim());

  app.enableCors({
    origin: corsOrigins,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'x-license-key',
      'x-sheet-id',
      'x-hmac-signature',
      'x-nonce',
      'x-timestamp',
    ],
    credentials: true,
  });

  // Global prefix
  app.setGlobalPrefix('v1', {
    exclude: ['admin', 'admin/*'], // admin routes không có prefix v1
  });

  // Global pipes — validate DTO với class-validator
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  // Global filters + interceptors
  app.useGlobalFilters(new AllExceptionsFilter());
  app.useGlobalInterceptors(new LoggingInterceptor(), new TransformInterceptor());

  // Swagger — chỉ bật khi không phải production
  const swaggerEnabled = configService.get<string>('SWAGGER_ENABLED', 'true') === 'true';
  if (swaggerEnabled) {
    const config = new DocumentBuilder()
      .setTitle('Phache POS API')
      .setDescription(
        'API backend cho hệ thống POS F&B Phache. Tích hợp Google Apps Script via HMAC.',
      )
      .setVersion('4.0.0')
      .addBearerAuth({ type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }, 'license-jwt')
      .addBearerAuth({ type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }, 'admin-jwt')
      .addApiKey({ type: 'apiKey', name: 'x-license-key', in: 'header' }, 'license-key')
      .addApiKey({ type: 'apiKey', name: 'x-hmac-signature', in: 'header' }, 'hmac-signature')
      .build();
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('docs', app, document, {
      swaggerOptions: { persistAuthorization: true },
    });
  }

  const port = configService.get<number>('PORT', 3110);
  await app.listen(port);

  console.log(`[POS API] Server chạy tại http://localhost:${port}`);
  if (swaggerEnabled) {
    console.log(`[POS API] Swagger docs: http://localhost:${port}/docs`);
  }
}

void bootstrap();
