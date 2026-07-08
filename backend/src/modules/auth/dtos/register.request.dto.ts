import {
  IsEmail,
  IsPhoneNumber,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
export class RegisterRequestDto {
  @IsEmail()
  email!: string;

  @IsString()
  @MaxLength(16)
  @MinLength(8)
  password!: string;

  @IsString()
  @MaxLength(16)
  @MinLength(8)
  confirmPassword!: string;

  @IsString()
  @IsPhoneNumber('TR')
  phone!: string;

  @IsString()
  @MinLength(3)
  username!: string;
}
