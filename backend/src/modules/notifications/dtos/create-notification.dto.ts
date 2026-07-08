import { IsOptional, IsString } from 'class-validator';

export class CreateNotificationDto {
  @IsString()
  @IsOptional()
  userId?: string;

  @IsString()
  @IsOptional()
  siteId?: string;

  @IsString()
  @IsOptional()
  teamId?: string;

  @IsString()
  title!: string;

  @IsString()
  message!: string;
}
