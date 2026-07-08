import { Module } from '@nestjs/common';
import { MonitorService } from './monitor.service';
import { SiteModule } from '../site/site.module';
import { SiteLogModule } from '../site-log/site-log.module';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [SiteModule, SiteLogModule, NotificationsModule],
  providers: [MonitorService],
})
export class MonitorModule {}
