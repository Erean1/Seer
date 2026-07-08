import {
  IsEmail,
  IsPhoneNumber,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateUserDto {
  @IsEmail()
  email!: string;

  @IsString()
  @MaxLength(16)
  @MinLength(8)
  passwordHash!: string;

  @IsString()
  @MinLength(3)
  username!: string;

  @IsPhoneNumber('TR')
  phone!: string;

  @IsString()
  role?: string;
}
