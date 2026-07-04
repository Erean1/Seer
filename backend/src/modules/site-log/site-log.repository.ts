import { Injectable } from '@nestjs/common';
import { ICreateSiteLog } from './interfaces/create-site-log.interface';
import { SiteLogEntity } from './entities/site-log.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class SiteLogRepository {
  constructor(
    @InjectRepository(SiteLogEntity)
    private siteLogRepository: Repository<SiteLogEntity>,
  ) {}

  async create(siteLogData: ICreateSiteLog): Promise<SiteLogEntity> {
    const siteLog = this.siteLogRepository.create(siteLogData);
    return await this.siteLogRepository.save(siteLog);
  }
  async getLastLog(siteId: string) {
    return await this.siteLogRepository.findOne({
      where: { siteId },
      order: {
        createdAt: 'DESC',
      },
    });
  }

  async getLogs(siteId: string, period: Date) {
    return await this.siteLogRepository
      .createQueryBuilder('site_logs')
      .where('site_logs.site_id = :siteId', { siteId })
      .andWhere('site_logs.createdAt > :dateLimit', { dateLimit: period })
      .orderBy('site_logs.createdAt', 'DESC')
      .getMany();
  }
}
