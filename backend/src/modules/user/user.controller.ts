import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { UserService } from './user.service';
import { ProfileService } from './profile.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import path from 'path';
import { AccessAuthGuard } from 'src/infrastructure/guards/access-auth.guard';
import { GetMeResponseDto } from './dtos/getMe.response.dto';
import { GetCurrentUserId } from 'src/infrastructure/decorators/current-user-id.decorator';
import { Throttle } from '@nestjs/throttler';
@Controller('user')
export class UserController {
  constructor(
    private readonly userService: UserService,
    private readonly profileService: ProfileService,
  ) {}

  // Profile
  @Throttle({ read: {} })
  @Get('profile/me')
  @UseGuards(AccessAuthGuard)
  async getMe(@GetCurrentUserId() userId: string): Promise<GetMeResponseDto> {
    return await this.profileService.getMe(userId);
  }

  @Throttle({ write: {} })
  @Post('profile/upload-avatar')
  @UseGuards(AccessAuthGuard)
  @UseInterceptors(
    FileInterceptor('avatar', {
      storage: diskStorage({
        destination: path.join(process.cwd(), 'uploads', 'user-avatars'),
        filename(req, file, callback) {
          const uniqueSuffix =
            Date.now() + '-' + Math.round(Math.random() * 1e9);
          callback(null, uniqueSuffix + '-' + file.originalname);
        },
      }),
    }),
  )
  async uploadAvatar(
    @UploadedFile() avatar,
    @GetCurrentUserId() userId: string,
  ) {
    await this.profileService.updateAvatar(userId, avatar);
    return 'OK';
  }

  // Reset Password
  @Throttle({ write: {} })
  @Post('sendPasswordResetOtp')
  async sendPasswordResetOtp(@Body('email') email: string): Promise<number> {
    return await this.userService.sendPasswordResetOtp(email);
  }

  @Throttle({ write: {} })
  @Post('resetPassword')
  async resetPassword(
    @Body('resetOtp') otpCode: string,
    @Body('password') password: string,
    @Body('confirmPassword') confirmPassword: string,
    @Body('email') email: string,
  ) {
    console.log(otpCode, password, confirmPassword, email);
    return await this.userService.resetPassword(
      otpCode,
      email,
      password,
      confirmPassword,
    );
  }
}
