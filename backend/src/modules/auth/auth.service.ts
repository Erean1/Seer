import { BadRequestException, Injectable } from '@nestjs/common';
import { UserService } from '../user/user.service';
import { RegisterRequestDto } from './dtos/register.request.dto';
import bcrypt from 'bcrypt';
@Injectable()
export class AuthService {
  constructor(private readonly userService: UserService) {}

  async register(registerDto: RegisterRequestDto) {
    await this.validateRegisterUser(registerDto);
    const hashedPw = await bcrypt.hash(registerDto.password, 10);
    const user = await this.userService.createUser({
      email: registerDto.email,
      username: registerDto.username,
      passwordHash: hashedPw,
    });
    return user;
  }

  async validateRegisterUser(data: RegisterRequestDto) {
    if (data.password !== data.confirmPassword) {
      throw new BadRequestException('passwords doesnt match');
    }
    const isExists = await this.userService.findByEmail(data.email);
    if (isExists) {
      throw new BadRequestException('user already exists');
    }
  }
}
