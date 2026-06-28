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

@Controller('/:teamId/sites')
export class SiteController {
  // add/update/delete/get site
  constructor(private readonly siteService: SiteService) {}

  @Get(':siteId')
  @UseGuards(AccessAuthGuard)
  async getSite(
    @Param('teamId') teamId: string,
    @Param('siteId') siteId: string,
    @GetCurrentUserId() userId: string,
  ): Promise<SiteEntity | null> {
    return await this.siteService.getSite(teamId, userId, siteId);
  }

  @Get()
  @UseGuards(AccessAuthGuard)
  async getTeamSiteList(
    @Param('teamId') teamId: string,
    @GetCurrentUserId() userId: string,
  ): Promise<SiteEntity[]> {
    return await this.siteService.getTeamSiteList(teamId, userId);
  }

  @Post()
  @UseGuards(AccessAuthGuard)
  async createSite(
    @Param('teamId') teamId: string,
    @Body() siteData: CreateSiteRequestDto,
    @GetCurrentUserId() userId: string,
  ): Promise<SiteEntity | null> {
    console.log('Geldi', siteData);

    return await this.siteService.createSite(teamId, userId, siteData);
  }

  @Put('/:siteId')
  @UseGuards(AccessAuthGuard)
  async updateSite(
    @Param('teamId') teamId: string,
    @Param('siteId') siteId: string,
    @Body() siteData: UpdateSiteRequestDto,
    @GetCurrentUserId() userId: string,
  ): Promise<SiteEntity> {
    return await this.siteService.updateSite(teamId, userId, siteId, siteData);
  }

  @Delete('/:siteId')
  @UseGuards(AccessAuthGuard)
  async deleteSite(
    @Param('teamId') teamId: string,
    @Param('siteId') siteId: string,
    @GetCurrentUserId() userId: string,
  ): Promise<void> {
    await this.siteService.deleteSite(teamId, userId, siteId);
  }
}
