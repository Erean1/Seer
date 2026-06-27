import { createParamDecorator } from '@nestjs/common';
import { ExecutionContextHost } from '@nestjs/core/helpers/execution-context-host';
import { Request } from 'express';

export const GetCurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContextHost) => {
    const request: Request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);
