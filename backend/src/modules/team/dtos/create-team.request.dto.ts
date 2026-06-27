import { IsString } from 'class-validator';

export class CreateTeamRequestDto {
  @IsString()
  teamName!: string;
}
