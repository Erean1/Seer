import {
  ConflictException,
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { TeamRepository } from './team.repository';
import { CreateTeamRequestDto } from './dtos/create-team.request.dto';
import { TeamMembersRepositry } from './team-member.repository';
import { TeamEntity } from './entities/team.entity';
import { TeamMemberEntity, UserRole } from './entities/team-member.entity';
import { TeamInviteCodeRepository } from './team-invite-code.repository';
import { NotificationsService } from '../notifications/notifications.service';
import { UserService } from '../user/user.service';
import { GetTeamResponseDto } from './dtos/get-team.response.dto';

@Injectable()
export class TeamService {
  constructor(
    private readonly teamRepository: TeamRepository,
    private readonly teamMembersRepository: TeamMembersRepositry,
    private readonly teamInviteCodeRepository: TeamInviteCodeRepository,
    private readonly notificationsService: NotificationsService,
    private readonly userService: UserService,
  ) {}

  async getMyTeams(userId: string): Promise<TeamEntity[]> {
    return this.teamRepository.getMyTeams(userId);
  }

  async getTeam(teamId: string): Promise<GetTeamResponseDto | null> {
    const team = await this.teamRepository.getTeam(teamId);
    const teamSitesCount = await this.teamRepository.getTeamSitesCount(teamId);
    return { team, teamSitesCount };
  }

  async createTeam(
    teamData: CreateTeamRequestDto,
    ownerId: string,
  ): Promise<TeamEntity> {
    try {
      const team: TeamEntity = await this.teamRepository.createTeam(teamData);
      await this.teamMembersRepository.addMember(team.id, ownerId, 'OWNER');
      return team;
    } catch (err) {
      throw new InternalServerErrorException('Smth wrong');
    }
  }

  async updateTeam(
    userId: string,
    teamId: string,
    teamData: CreateTeamRequestDto,
  ): Promise<TeamEntity> {
    const newSlug = teamData.teamName
      .toLowerCase()
      .trim()
      .replace(/ğ/g, 'g')
      .replace(/ü/g, 'u')
      .replace(/ş/g, 's')
      .replace(/ı/g, 'i')
      .replace(/ö/g, 'o')
      .replace(/ç/g, 'c');

    const isMember = await this.isMember(teamId, userId);
    this.isOwner(isMember.role);

    teamData['slug'] = newSlug;
    const team = await this.teamRepository.getTeam(teamId);
    return this.teamRepository.updateTeam(team as TeamEntity, teamData);
  }
  async deleteTeam(userId: string, teamId: string): Promise<void> {
    const isMember = await this.isMember(teamId, userId);
    this.isOwner(isMember.role);
    await this.teamRepository.deleteTeam(teamId);
  }

  // MEMBER OPERATIONS
  async getMembers(teamId: string): Promise<TeamMemberEntity[]> {
    return await this.teamMembersRepository.getMembers(teamId);
  }

  async sendTeamInviteCode(
    teamId: string,
    username: string,
    reqUserId: string,
  ) {
    const inviteCode = this.generateCode();

    const user = await this.userService.findByUsername(username);

    if (!user) {
      throw new NotFoundException({
        title: 'Validation Failed',
        message: 'User not found',
      });
    }

    await this.teamInviteCodeRepository.create({
      teamId,
      userId: user?.id,
      inviteCode,
    });

    await this.notificationsService.sendNotification(
      ['local'],
      [{ entityName: 'user', entityId: user?.id }],
      'Team Invite',
      `Team Invite Code ${inviteCode}`,
    );
    return inviteCode;
  }

  async joinTeam(userId: string, inviteCode: string) {
    const inviteIsExists = await this.teamInviteCodeRepository.findOne(
      userId,
      inviteCode,
    );

    if (!inviteIsExists) {
      throw new NotFoundException({
        title: 'Validation Failed',
        message: 'Invalid code or expired code',
      });
    }

    const isMember = await this.teamMembersRepository.getMember(
      inviteIsExists.teamId,
      userId,
    );

    if (isMember) {
      throw new ConflictException({
        title: 'Join Team Failed',
        message: "You're already member of team",
      });
    }

    await this.teamInviteCodeRepository.delete(inviteIsExists.id);
    return await this.teamMembersRepository.addMember(
      inviteIsExists.teamId,
      userId,
    );
  }

  async removeMember(
    teamId: string,
    userId: string,
    reqUserId: string,
  ): Promise<void> {
    const isMember = await this.isMember(teamId, reqUserId);
    this.isOwner(isMember.role);
    await this.teamMembersRepository.removeMember(teamId, userId);
  }

  async isMember(teamId: string, userId: string): Promise<TeamMemberEntity> {
    const isMember = await this.teamMembersRepository.getMember(teamId, userId);
    if (!isMember) {
      throw new ForbiddenException('Access Denied');
    }
    return isMember;
  }

  isOwner(memberRole: UserRole): void {
    const isOwner = memberRole === UserRole.OWNER;
    if (!isOwner) {
      throw new ForbiddenException('Access Denied');
    }
  }

  generateCode() {
    let result = '';
    let characters =
      'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let charactersLength = characters.length;
    for (let i = 0; i < 8; i++) {
      result += characters.charAt(Math.floor(Math.random() * charactersLength));
    }
    return result;
  }
}
