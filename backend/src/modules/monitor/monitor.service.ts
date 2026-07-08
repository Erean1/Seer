import { Injectable } from '@nestjs/common';
import { SiteService } from '../site/site.service';
import { Cron, CronExpression } from '@nestjs/schedule';
import axios from 'axios';
import { AxiosError } from 'axios';
import { SiteLogService } from '../site-log/site-log.service';
import { SiteStatus } from '../site-log/entities/site-log.entity';
import { NotificationsService } from '../notifications/notifications.service';
@Injectable()
export class MonitorService {
  constructor(
    private readonly siteService: SiteService,
    private readonly siteLogService: SiteLogService,
    private readonly notificationsService: NotificationsService,
  ) {}

  @Cron(CronExpression.EVERY_MINUTE)
  async handleMonitor() {
    const sites = await this.siteService.getActiveSites();

    const sitesForPing = await Promise.all(
      sites.map(async (site) => {
        const siteHasLog = await this.siteLogService.getLastLog(site.id);
        if (!siteHasLog) {
          return { id: site.id, url: site.url };
        }
        if (siteHasLog) {
          const now = new Date(Date.now());
          if (
            now.getTime() - siteHasLog.createdAt.getTime() >=
            site.checkInterval
          ) {
            console.log('giriyor');
            return { id: site.id, url: site.url };
          }
        }
      }),
    );
    await Promise.allSettled(
      sitesForPing.map(async (site) => {
        const requestStart = new Date(Date.now());

        const response = await this.makeRequest(site!.url);
        const responseTime =
          new Date(Date.now()).getTime() - requestStart.getTime();
        if (response.status === SiteStatus.DOWN) {
          await this.notificationsService.create({
            siteId: site!.id,
            message: 'Your site status is down',
            title: 'Site Status',
          });
        }
        await this.siteLogService.create({
          siteId: site!.id,
          status: response.status,
          statusCode: response.statusCode,
          responseTime,
          message: response.message,
        });
      }),
    );
  }

  private async makeRequest(url: string) {
    try {
      const res = await axios.get(url, { timeout: 5000 });

      return {
        url,
        status: SiteStatus.UP,
        statusCode: res.status,
        message: 'Her şey okey!',
      };
    } catch (err) {
      if (err instanceof AxiosError) {
        const axiosError = err as AxiosError;
        let statusCode = axiosError.response?.status || 0;
        const errorCode = axiosError.code;

        if (errorCode === 'ENOTFOUND' || errorCode === 'ERR_INVALID_URL') {
          return {
            url,
            status: SiteStatus.UNKNOWN,
            statusCode: 0,
            message: 'Geçersiz adres veya DNS bulunamadı',
          };
        }

        if (
          errorCode === 'ECONNREFUSED' ||
          errorCode === 'ETIMEDOUT' ||
          (statusCode >= 500 && statusCode <= 599)
        ) {
          if (axiosError.status) statusCode = axiosError.status;
          return {
            url,
            status: SiteStatus.DOWN,
            statusCode,
            message: 'Sunucu Kapalı',
          };
        }

        if (axiosError.status) statusCode = axiosError.status;

        return {
          url,
          status: SiteStatus.UP,
          statusCode,
          message: 'Site ayakta ama bir şeyler yanlış gitti',
        };
      }

      return {
        url,
        status: SiteStatus.DOWN,
        statusCode: 0,
        error: (err as Error).message,
      };
    }
  }
}
