import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';
export class LoginRequestDto {
  @IsEmail()
  email!: string;

  @IsString()
  @MaxLength(16)
  @MinLength(8)
  password!: string;
}
