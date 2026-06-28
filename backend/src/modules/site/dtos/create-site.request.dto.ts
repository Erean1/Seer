import {
  IsString,
  IsNotEmpty,
  IsUrl,
  IsNumber,
  IsOptional,
} from 'class-validator';

export class CreateSiteRequestDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsUrl({}, { message: 'Lütfen geçerli bir URL giriniz.' })
  @IsNotEmpty()
  url!: string;

  @IsNumber()
  @IsOptional()
  checkInterval?: number;
}
