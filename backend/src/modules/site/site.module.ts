import { Module } from '@nestjs/common';
import { SiteController } from './site.controller';
import { SiteService } from './site.service';
import { SiteRepository } from './site.repository';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SiteEntity } from './entities/site.entity';
import { TeamModule } from '../team/team.module';

@Module({
  imports: [TypeOrmModule.forFeature([SiteEntity]), TeamModule],
  controllers: [SiteController],
  providers: [SiteService, SiteRepository],
  exports: [SiteService],
})
export class SiteModule {}
