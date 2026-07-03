import { Injectable, NotFoundException } from '@nestjs/common';
import { SiteRepository } from './site.repository';
import { SiteEntity, SiteStatus } from './entities/site.entity';
import { CreateSiteRequestDto } from './dtos/create-site.request.dto';
import { UpdateSiteRequestDto } from './dtos/update-site.request.dto';
import { TeamService } from '../team/team.service';

@Injectable()
export class SiteService {
  constructor(
    private readonly siteRepository: SiteRepository,
    private readonly teamService: TeamService,
  ) {}

  async getActiveSites() {
    return this.siteRepository.getActiveSites();
  }

  async getSite(
    teamId: string,
    userId: string,
    siteId: string,
  ): Promise<SiteEntity | null> {
    // Takım var mı , site takımın içinde var mı , isteği yapan kullanıcı takımın memberi mi ,
    const team = await this.teamIsExists(teamId);
    this.siteExistsOnTeam(team, siteId);
    await this.teamService.isMember(teamId, userId);

    return await this.siteRepository.getSite(siteId);
  }
  async getTeamSiteList(teamId: string, userId: string): Promise<SiteEntity[]> {
    await this.teamIsExists(teamId);

    await this.teamService.isMember(teamId, userId);

    return await this.siteRepository.getTeamSiteList(teamId);
  }

  async createSite(
    teamId: string,
    userId: string,
    siteData: CreateSiteRequestDto,
  ): Promise<SiteEntity | null> {
    await this.teamIsExists(teamId);

    const member = await this.teamService.isMember(teamId, userId);
    this.teamService.isOwner(member.role);

    return await this.siteRepository.createSite(teamId, siteData);
  }

  async updateSite(
    teamId: string,
    userId: string,
    siteId: string,
    siteData: UpdateSiteRequestDto,
  ): Promise<SiteEntity> {
    await this.teamIsExists(teamId);

    const member = await this.teamService.isMember(teamId, userId);
    this.teamService.isOwner(member.role);

    const site = await this.siteIsExists(siteId);

    return await this.siteRepository.updateSite(site, siteData);
  }

  async deleteSite(
    teamId: string,
    userId: string,
    siteId: string,
  ): Promise<void> {
    await this.teamIsExists(teamId);

    const member = await this.teamService.isMember(teamId, userId);
    this.teamService.isOwner(member.role);

    await this.siteRepository.deleteSite(siteId);
  }

  async updateCheckStatus(siteId: string, checkedDate, status, message) {
    let siteStatus;
    if (!status) {
      siteStatus = SiteStatus.UNKNOWN;
    } else if (status === 200) {
      siteStatus = SiteStatus.UP;
    } else {
      siteStatus = SiteStatus.DOWN;
    }

    await this.siteRepository.updateCheckStatus(
      siteId,
      checkedDate,
      siteStatus,
    );
  }

  private siteExistsOnTeam(team, siteId: string) {
    console.log(team);
  }

  private async teamIsExists(teamId: string) {
    const teamIsExists = await this.teamService.getTeam(teamId);
    if (!teamIsExists) {
      throw new NotFoundException('Team Not Found');
    }
    return teamIsExists;
  }
  private async siteIsExists(siteId: string): Promise<SiteEntity> {
    const siteIsExists = await this.siteRepository.getSite(siteId);
    if (!siteIsExists) {
      throw new NotFoundException('Site Not Found');
    }
    return siteIsExists;
  }
}
