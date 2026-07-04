import { SiteStatus } from '../entities/site-log.entity';

export interface ICreateSiteLog {
  siteId: string;
  status: SiteStatus;
  statusCode?: number;
  responseTime?: number;
  message?: string;
}
