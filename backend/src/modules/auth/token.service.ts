import { JwtService } from '@nestjs/jwt';
import { UserService } from '../user/user.service';
import bcrypt from 'bcrypt';
import { Injectable } from '@nestjs/common';
@Injectable()
export class TokenService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly userService: UserService,
  ) {}

  generateAccessToken(payload) {
    return this.jwtService.sign(payload);
  }
  generateRefreshToken(id: string) {
    return this.jwtService.sign(
      { sub: id },
      { secret: process.env.REFRESH_SECRET, expiresIn: '7d' },
    );
  }
  async verifyRefreshToken(token: string, refreshTokenHash: string) {
    return await bcrypt.compare(token, refreshTokenHash);
  }
  async updateRefreshToken(userId: string, refreshTokenHash: string) {
    return await this.userService.updateRefreshToken(userId, refreshTokenHash);
  }
}
