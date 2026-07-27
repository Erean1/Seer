import { InjectRepository } from '@nestjs/typeorm';
import { TeamMemberEntity, UserRole } from './entities/team-member.entity';
import { Repository } from 'typeorm';
import { Injectable } from '@nestjs/common';

@Injectable()
export class TeamMembersRepositry {
  constructor(
    @InjectRepository(TeamMemberEntity)
    private readonly teamMembersRepository: Repository<TeamMemberEntity>,
  ) {}

  // getMembers - addMember - removeMember

  async getMember(
    teamId: string,
    userId: string,
  ): Promise<TeamMemberEntity | null> {
    return await this.teamMembersRepository.findOne({
      where: { team: { id: teamId }, user: { id: userId } },
    });
  }

  async getMembers(teamId: string): Promise<TeamMemberEntity[]> {
    return await this.teamMembersRepository.find({
      where: { team: { id: teamId } },
      relations: { user: true },
      select: {
        user: {
          username: true,
          avatarUrl: true,
        },
      },
    });
  }

  async addMember(
    teamId: string,
    userId: string,
    role?: string,
  ): Promise<TeamMemberEntity> {
    const teamMember = this.teamMembersRepository.create({
      user: { id: userId },
      team: { id: teamId },
      role: role as UserRole,
    });
    return await this.teamMembersRepository.save(teamMember);
  }

  async removeMember(teamId: string, userId: string): Promise<void> {
    await this.teamMembersRepository.delete({
      user: { id: userId },
      team: { id: teamId },
    });
  }
}
