import {
  BadRequestException,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { TeamService } from 'src/modules/team/team.service';
import { ICurrentUser } from '../interfaces/current-user.interface';

@Injectable()
export class TeamRoleGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private teamService: TeamService,
  ) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const ctx = context.switchToHttp();
    const request = ctx.getRequest<Request>();
    const user = request.user as ICurrentUser;
    const teamId = request.params.teamId;

    if (!user) {
      throw new UnauthorizedException('Unauthorized');
    }
    if (!teamId) {
      throw new BadRequestException('Invalid Team ');
    }

    const roles = this.reflector.get<string[]>('roles', context.getHandler());
    if (!roles || roles.length === 0) {
      return true;
    }
    const isMember = await this.teamService.isMember(
      teamId as string,
      user?.id,
    );

    const hasRole = roles.includes(isMember.role);
    if (!hasRole) {
      throw new ForbiddenException('Bu işlem için rolünüz yetersizdir.');
    }

    return true;
  }
}
