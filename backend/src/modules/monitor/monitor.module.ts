import { Module } from '@nestjs/common';
import { MonitorService } from './monitor.service';
import { SiteModule } from '../site/site.module';

@Module({
  imports: [SiteModule],
  providers: [MonitorService],
})
export class MonitorModule {}
