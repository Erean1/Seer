import { Module } from '@nestjs/common';
import { SiteLogService } from './site-log.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SiteLogEntity } from './entities/site-log.entity';
import { SiteLogRepository } from './site-log.repository';
import { SiteLogController } from './site-log.controller';

@Module({
  imports: [TypeOrmModule.forFeature([SiteLogEntity])],
  providers: [SiteLogService, SiteLogRepository],
  exports: [SiteLogService],
  controllers: [SiteLogController],
})
export class SiteLogModule {}
