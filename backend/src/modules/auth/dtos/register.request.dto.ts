import {
  IsEmail,
  IsPhoneNumber,
  IsString,
  IsStrongPassword,
  MaxLength,
  MinLength,
} from 'class-validator';
export class RegisterRequestDto {
  @IsEmail()
  email!: string;

  @IsString({ message: 'Password must be string' })
  @MaxLength(20, { message: 'Password can be maximum 20 character' })
  @IsStrongPassword({
    minLength: 8,
    minLowercase: 1,
    minUppercase: 1,
    minSymbols: 1,
    minNumbers: 1,
  })
  password!: string;

  @IsString({ message: 'Password must be string' })
  @MaxLength(20, { message: 'Password can be maximum 20 character' })
  @IsStrongPassword({
    minLength: 8,
    minLowercase: 1,
    minUppercase: 1,
    minSymbols: 1,
    minNumbers: 1,
  })
  confirmPassword!: string;

  @IsString({ message: 'phone field must be string' })
  @IsPhoneNumber('TR')
  phone!: string;

  @IsString({ message: 'username field must be string' })
  @MinLength(3, { message: 'username must be at least 3 characters long ' })
  username!: string;
}
