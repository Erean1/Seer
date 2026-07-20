import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import { TransformHttpResponseInterceptor } from './infrastructure/interceptors/http-response.interceptor';
import { HttpResponseExceptionFilter } from './infrastructure/filters/HttpResponseException.filter';
import helmet from 'helmet';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // 1. CORS en üste alınmalı ve detaylandırılmalı
  app.enableCors({
    origin: ['http://localhost:5173', 'http://127.0.0.1:5173'], // Her iki localhost varyasyonuna da izin ver
    credentials: true, // Signed Cookies için şart
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'Accept',
      'X-Requested-With',
    ],
  });

  // 2. Helmet CORS'u bloklamayacak şekilde ayarlanmalı
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      crossOriginOpenerPolicy: { policy: 'unsafe-none' },
    }),
  );

  // 3. Cookie Parser
  app.use(cookieParser(process.env.COOKIES_SECRET));

  // Global Prefix & Versioning
  app.setGlobalPrefix('api');
  app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });

  // Pipes, Interceptors & Filters
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );
  app.useGlobalInterceptors(new TransformHttpResponseInterceptor());
  app.useGlobalFilters(new HttpResponseExceptionFilter());

  // Static Assets
  app.useStaticAssets(join(process.cwd(), 'uploads'), {
    prefix: '/api/v1/uploads/',
  });

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
