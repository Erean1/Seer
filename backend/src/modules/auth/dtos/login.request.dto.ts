import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';
export class LoginRequestDto {
  @IsEmail()
  email!: string;

  @IsString({ message: 'password must be string' })
  password!: string;
}
