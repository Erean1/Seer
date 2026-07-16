import {
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { TeamRepository } from './team.repository';
import { CreateTeamRequestDto } from './dtos/create-team.request.dto';
import { TeamMembersRepositry } from './team-member.repository';
import { TeamEntity } from './entities/team.entity';
import { TeamMemberEntity, UserRole } from './entities/team-member.entity';

@Injectable()
export class TeamService {
  constructor(
    private readonly teamRepository: TeamRepository,
    private readonly teamMembersRepository: TeamMembersRepositry,
  ) {}

  async getMyTeams(userId: string): Promise<TeamEntity[]> {
    return this.teamRepository.getMyTeams(userId);
  }

  async getTeam(teamId: string): Promise<TeamEntity | null> {
    const team = await this.teamRepository.getTeam(teamId);
    return team;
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

  async addMember(
    teamId: string,
    userId: string,
    reqUserId: string,
  ): Promise<TeamMemberEntity> {
    const isMember = await this.isMember(teamId, reqUserId);
    this.isOwner(isMember.role);
    return await this.teamMembersRepository.addMember(teamId, userId);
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
}
