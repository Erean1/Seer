import { InjectRepository } from '@nestjs/typeorm';
import { TeamEntity } from './entities/team.entity';
import { CreateTeamRequestDto } from './dtos/create-team.request.dto';
import { FindOptionsRelations, Repository } from 'typeorm';
import { Injectable } from '@nestjs/common';

@Injectable()
export class TeamRepository {
  constructor(
    @InjectRepository(TeamEntity)
    private readonly teamRepository: Repository<TeamEntity>,
  ) {}
  // getAllTeams - getTeam - getUserTeams - createTeam - updateTeam - deleteTeam

  async getMyTeams(userId: string): Promise<TeamEntity[]> {
    return await this.teamRepository
      .createQueryBuilder('team')
      .innerJoin('team.members', 'teamMember')
      .where('teamMember.user = :userId', { userId })
      .getMany();
  }

  async getAllTeams(): Promise<TeamEntity[]> {
    return await this.teamRepository.find({});
  }

  async getTeam<TRelations extends FindOptionsRelations<TeamEntity>>(
    teamId: string,
    relations?: TRelations,
  ): Promise<TeamEntity | null> {
    return await this.teamRepository.findOne({
      where: { id: teamId },
      relations: relations ?? {},
    });
  }

  async createTeam(teamData: CreateTeamRequestDto): Promise<TeamEntity> {
    const team = this.teamRepository.create({ ...teamData });

    return await this.teamRepository.save(team);
  }

  async updateTeam(team: TeamEntity, teamData): Promise<TeamEntity> {
    this.teamRepository.merge(team, teamData);
    return await this.teamRepository.save(team);
  }
  async deleteTeam(teamId: string): Promise<void> {
    await this.teamRepository.delete({ id: teamId });
  }
}
