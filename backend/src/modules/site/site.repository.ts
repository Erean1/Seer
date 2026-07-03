import { InjectRepository } from '@nestjs/typeorm';
import { SiteEntity, SiteStatus } from './entities/site.entity';
import { Repository } from 'typeorm';
import { CreateSiteRequestDto } from './dtos/create-site.request.dto';
import { UpdateSiteRequestDto } from './dtos/update-site.request.dto';
import { Injectable } from '@nestjs/common';

@Injectable()
export class SiteRepository {
  constructor(
    @InjectRepository(SiteEntity)
    private readonly siteRepository: Repository<SiteEntity>,
  ) {}

  async getActiveSites(): Promise<SiteEntity[]> {
    return await this.siteRepository.find({ where: { isActive: true } });
  }

  async getSite(siteId: string): Promise<SiteEntity | null> {
    return await this.siteRepository.findOne({ where: { id: siteId } });
  }

  async getTeamSiteList(teamId: string): Promise<SiteEntity[]> {
    return await this.siteRepository
      .createQueryBuilder('site')
      .innerJoin('site.team', 'siteTeam')
      .where('siteTeam.id = :teamId', { teamId })
      .getMany();
  }

  async createSite(
    teamId: string,
    siteData: CreateSiteRequestDto,
  ): Promise<SiteEntity | null> {
    const site = this.siteRepository.create({
      team: { id: teamId },
      ...siteData,
    });
    return await this.siteRepository.save(site);
  }

  async updateSite(
    site: SiteEntity,
    siteData: UpdateSiteRequestDto,
  ): Promise<SiteEntity> {
    this.siteRepository.merge(site, siteData);
    return await this.siteRepository.save(site);
  }

  async deleteSite(siteId: string): Promise<void> {
    await this.siteRepository.delete(siteId);
  }

  async updateCheckStatus(
    siteId: string,
    checkedDate: Date,
    status: SiteStatus,
  ) {
    return await this.siteRepository.update(siteId, {
      lastCheckedAt: checkedDate,
      status,
    });
  }
}
