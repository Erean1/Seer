import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UserService } from './user.service';
import { GetMeResponseDto } from './dtos/getMe.response.dto';
import path from 'path';
import { existsSync, unlink, unlinkSync } from 'fs';

@Injectable()
export class ProfileService {
  constructor(private userService: UserService) {}
  async getMe(userId: string): Promise<GetMeResponseDto> {
    const user = await this.userService.getUser(userId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    return {
      email: user?.email,
      username: user?.username,
      isVerified: user?.isVerified,
      role: user?.role,
      avatarUrl: user?.avatarUrl,
      createdAt: user?.createdAt,
    };
  }
  async updateAvatar(userId: string, file) {
    const user = await this.userService.findById(userId);
    if (user?.avatarUrl) {
      const filePath = path.join(
        __dirname,
        '..',
        '..',
        '..',
        'uploads',
        'user-avatars',
        user.avatarUrl,
      );
      if (existsSync(filePath)) {
        unlinkSync(filePath);
      }
    }
    return await this.userService.updateUserAvatar(userId, file.filename);
  }
}
