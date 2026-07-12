import { CallHandler, ExecutionContext, NestInterceptor } from '@nestjs/common';
import { Request, Response } from 'express';
import { map, Observable } from 'rxjs';

interface ApiResponse<T> {
  status: number | undefined;
  success: boolean;
  ip: string | undefined;
  url: string;
  method: string;
  data: T;
}

export class TransformHttpResponseInterceptor<T> implements NestInterceptor<
  T,
  ApiResponse<T>
> {
  intercept(
    context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<ApiResponse<T>> {
    const req: Request = context.switchToHttp().getRequest();
    const res: Response = context.switchToHttp().getResponse();
    return next.handle().pipe(
      map(
        (data: T): ApiResponse<T> => ({
          status: res.statusCode,
          success: true,
          ip: req.ip,
          url: req.url,
          method: req.method,
          data,
        }),
      ),
    );
  }
}
