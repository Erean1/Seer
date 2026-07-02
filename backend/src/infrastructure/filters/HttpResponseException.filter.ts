import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch(HttpException)
export class HttpResponseExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const responseOptions = {
      status: exception.getStatus(),
      detail: exception.message,
      rastgele: exception.name,
      instance: request.url,
    };

    response.status(exception.getStatus()).json(responseOptions);
  }
}
