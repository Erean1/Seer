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
    const exceptionResponse = exception.getResponse() as {
      title: string;
      message: string;
    };
    const responseOptions = {
      success: false,
      status: exception.getStatus(),
      title: exceptionResponse.title,
      detail: exceptionResponse['message'],
      instance: request.url,
    };

    response.status(exception.getStatus()).json(responseOptions);
  }
}
