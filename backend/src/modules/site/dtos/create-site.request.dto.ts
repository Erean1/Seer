import { IsString, IsNotEmpty, IsNumber, IsOptional } from 'class-validator';

export class CreateSiteRequestDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsNotEmpty()
  url!: string;

  @IsNumber()
  @IsOptional()
  checkInterval?: number;
}
