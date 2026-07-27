import { Injectable, NotFoundException } from '@nestjs/common';
import { SiteLogRepository } from './site-log.repository';
import { ICreateSiteLog } from './interfaces/create-site-log.interface';
import { SiteLogEntity, SiteStatus } from './entities/site-log.entity';

@Injectable()
export class SiteLogService {
  constructor(private readonly siteLogRepository: SiteLogRepository) {}

  async getLastLog(siteId: string) {
    return await this.siteLogRepository.getLastLog(siteId);
  }

  async create(siteLogData: ICreateSiteLog): Promise<void> {
    await this.siteLogRepository.create(siteLogData);
  }
  async getLogs(siteId: string, period: string): Promise<SiteLogEntity[]> {
    const periodDate = new Date();
    if (period === '7d') {
      periodDate.setDate(periodDate.getDate() - 7);
    } else if (period === '24h') {
      periodDate.setHours(periodDate.getHours() - 24);
    } else if (period === '30d') {
      periodDate.setMonth(periodDate.getMonth() - 1);
    } else if (period === '30m') {
      periodDate.setMinutes(periodDate.getMinutes() - 30);
    }
    return await this.siteLogRepository.getLogs(siteId, periodDate);
  }

  async getUptimePercentage(siteId: string) {
    const siteLogs = await this.getLogs(siteId, '30d');
    if (!siteLogs || siteLogs.length === 0) {
      throw new NotFoundException('Site Logs Not Found');
    }
    const statusCounts = { up: 0, down: 0, unknown: 0 };
    siteLogs.forEach((siteLog) => {
      if (siteLog.status === SiteStatus.UP) {
        statusCounts.up++;
      } else if (siteLog.status === SiteStatus.DOWN) {
        statusCounts.down++;
      } else if (siteLog.status === SiteStatus.UNKNOWN) {
        statusCounts.unknown++;
      }
    });
    if (statusCounts.up !== 0) {
      const uptimePercentage =
        (statusCounts.up /
          (statusCounts.up + statusCounts.down + statusCounts.unknown)) *
        100;
      return uptimePercentage;
    } else {
      return 0;
    }
  }
}
