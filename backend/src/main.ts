import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import { TransformHttpResponseInterceptor } from './infrastructure/interceptors/http-response.interceptor';
import { HttpResponseExceptionFilter } from './infrastructure/filters/HttpResponseException.filter';
import helmet from 'helmet';
async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.enableCors();
  app.use(cookieParser(process.env.COOKIES_SECRET));
  app.use(helmet());

  app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });
  app.useGlobalInterceptors(new TransformHttpResponseInterceptor());
  app.useGlobalFilters(new HttpResponseExceptionFilter());

  app.setGlobalPrefix('api');

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
