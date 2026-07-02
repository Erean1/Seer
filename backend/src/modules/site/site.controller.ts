import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { SiteService } from './site.service';
import { SiteEntity } from './entities/site.entity';
import { CreateSiteRequestDto } from './dtos/create-site.request.dto';
import { UpdateSiteRequestDto } from './dtos/update-site.request.dto';
import { GetCurrentUserId } from 'src/infrastructure/decorators/current-user-id.decorator';
import { AccessAuthGuard } from 'src/infrastructure/guards/access-auth.guard';
import { Throttle } from '@nestjs/throttler';
import { TeamRoleGuard } from 'src/infrastructure/guards/team-role.guard';
import { Roles } from 'src/infrastructure/decorators/roles.decorator';
import { UserRole } from '../team/entities/team-member.entity';

@Controller('/:teamId/sites')
export class SiteController {
  // add/update/delete/get site
  constructor(private readonly siteService: SiteService) {}

  @Throttle({ read: {} })
  @Get(':siteId')
  @Roles(UserRole.DEVELOPER, UserRole.OWNER)
  @UseGuards(AccessAuthGuard, TeamRoleGuard)
  async getSite(
    @Param('teamId') teamId: string,
    @Param('siteId') siteId: string,
    @GetCurrentUserId() userId: string,
  ): Promise<SiteEntity | null> {
    return await this.siteService.getSite(teamId, userId, siteId);
  }

  @Throttle({ read: {} })
  @Get()
  @Roles(UserRole.DEVELOPER, UserRole.OWNER)
  @UseGuards(AccessAuthGuard, TeamRoleGuard)
  async getTeamSiteList(
    @Param('teamId') teamId: string,
    @GetCurrentUserId() userId: string,
  ): Promise<SiteEntity[]> {
    return await this.siteService.getTeamSiteList(teamId, userId);
  }

  @Throttle({ write: {} })
  @Post()
  @Roles(UserRole.OWNER)
  @UseGuards(AccessAuthGuard, TeamRoleGuard)
  async createSite(
    @Param('teamId') teamId: string,
    @Body() siteData: CreateSiteRequestDto,
    @GetCurrentUserId() userId: string,
  ): Promise<SiteEntity | null> {
    console.log('Geldi', siteData);

    return await this.siteService.createSite(teamId, userId, siteData);
  }

  @Throttle({ write: {} })
  @Put('/:siteId')
  @Roles(UserRole.OWNER)
  @UseGuards(AccessAuthGuard, TeamRoleGuard)
  async updateSite(
    @Param('teamId') teamId: string,
    @Param('siteId') siteId: string,
    @Body() siteData: UpdateSiteRequestDto,
    @GetCurrentUserId() userId: string,
  ): Promise<SiteEntity> {
    return await this.siteService.updateSite(teamId, userId, siteId, siteData);
  }

  @Throttle({ write: {} })
  @Delete('/:siteId')
  @Roles(UserRole.OWNER)
  @UseGuards(AccessAuthGuard, TeamRoleGuard)
  async deleteSite(
    @Param('teamId') teamId: string,
    @Param('siteId') siteId: string,
    @GetCurrentUserId() userId: string,
  ): Promise<void> {
    await this.siteService.deleteSite(teamId, userId, siteId);
  }
}
