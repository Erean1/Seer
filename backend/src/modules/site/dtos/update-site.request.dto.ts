import { IsString, IsNumber, IsOptional } from 'class-validator';

export class UpdateSiteRequestDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  url?: string;

  @IsNumber()
  @IsOptional()
  checkInterval?: number;
}
