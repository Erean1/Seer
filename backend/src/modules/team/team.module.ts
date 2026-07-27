import { Module } from '@nestjs/common';
import { TeamController } from './team.controller';
import { TeamService } from './team.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TeamEntity } from './entities/team.entity';
import { TeamMemberEntity } from './entities/team-member.entity';
import { TeamMembersRepositry } from './team-member.repository';
import { TeamRepository } from './team.repository';
import { TeamInviteCodeRepository } from './team-invite-code.repository';
import { TeamInviteCodeEntity } from './entities/team-invite-code.entity';
import { NotificationsModule } from '../notifications/notifications.module';
import { UserModule } from '../user/user.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      TeamEntity,
      TeamMemberEntity,
      TeamInviteCodeEntity,
    ]),
    NotificationsModule,
    UserModule,
  ],
  controllers: [TeamController],
  providers: [
    TeamService,
    TeamMembersRepositry,
    TeamRepository,
    TeamInviteCodeRepository,
  ],
  exports: [TeamService],
})
export class TeamModule {}
