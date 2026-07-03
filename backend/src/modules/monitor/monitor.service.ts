import { Injectable } from '@nestjs/common';
import { SiteService } from '../site/site.service';
import { Cron, CronExpression } from '@nestjs/schedule';
import axios from 'axios';
import { AxiosError } from 'axios';
@Injectable()
export class MonitorService {
  constructor(private readonly siteService: SiteService) {}

  @Cron(CronExpression.EVERY_MINUTE)
  async handleMonitor() {
    const sites = await this.siteService.getActiveSites();

    const sitesForPing = sites.filter((site) => site.lastCheckedAt == null);

    sitesForPing.push(
      ...sites.filter((site) => {
        if (site.lastCheckedAt != null) {
          const now = Date.now();
          return now - site.lastCheckedAt.getTime() > site.checkInterval;
        }
      }),
    );

    await Promise.all(
      sitesForPing.map(async (site) => {
        const response = await this.makeRequest(site.url);
        const checkedDate = new Date(Date.now());
        return await this.siteService.updateCheckStatus(
          site.id,
          checkedDate,
          response.statusCode,
          response.message,
        );
      }),
    );
  }

  private async makeRequest(url: string) {
    try {
      const res = await axios.get(url, { timeout: 5000 });

      return {
        url,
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
          return { url, statusCode, message: 'Sunucu Kapalı' };
        }

        if (axiosError.status) statusCode = axiosError.status;

        return {
          url,
          statusCode,
          message: 'Site ayakta ama bir şeyler yanlış gitti',
        };
      }

      return {
        url,
        statusCode: 0,
        error: (err as Error).message,
      };
    }
  }
}
