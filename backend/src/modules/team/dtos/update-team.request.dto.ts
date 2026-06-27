import { IsString } from 'class-validator';

export class UpdateTeamRequestDto {
  @IsString()
  teamName!: string;
}
