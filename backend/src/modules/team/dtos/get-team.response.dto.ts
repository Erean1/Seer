import { TeamEntity } from '../entities/team.entity';

export class GetTeamResponseDto {
  team!: TeamEntity | null;
  teamSitesCount!: number;
}
