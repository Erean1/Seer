import { Controller, Get, Param, Query } from '@nestjs/common';
import { SiteLogService } from './site-log.service';
import { Throttle } from '@nestjs/throttler';

@Controller('/teams/:teamId/sites/:siteId/logs')
export class SiteLogController {
  constructor(private readonly siteLogService: SiteLogService) {}

  @Get('uptime')
  getUptimePercentage(@Param('siteId') siteId: string) {
    return this.siteLogService.getUptimePercentage(siteId);
  }
  @Throttle({ read: {} })
  @Get()
  getLogs(@Param('siteId') siteId: string, @Query('period') period: string) {
    return this.siteLogService.getLogs(siteId, period);
  }
}
