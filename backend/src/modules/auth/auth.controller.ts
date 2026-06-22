import type { Request, Response } from 'express';
// Nestjs te @Res yapinca yanındaki resin tipini otomatik response yapar jse gömer ben yanına : Response yazınca gidip expresstekini okuyamaz ve js derki bilmiyorum
// gömemem o yüzden sadece type diyorum js e gömme diyorum
import {
  Body,
  Controller,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterRequestDto } from './dtos/register.request.dto';
import { LoginRequestDto } from './dtos/login.request.dto';
import { RefreshAuthGuard } from 'src/modules/auth/guards/refresh-auth.guard';
import { UserEntity } from '../user/entities/user.entity';

@Controller('auth')
export class AuthController {
  // Register - Login - VerifyUser - SendResetOtp - ResetPassword
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  async register(@Body() registerDto: RegisterRequestDto) {
    return await this.authService.register(registerDto);
  }

  @Post('login')
  async login(
    @Res({ passthrough: true }) res: Response,
    @Body() loginDto: LoginRequestDto,
  ) {
    const { accessToken, refreshToken, user } =
      await this.authService.login(loginDto);
    res.cookie('accessToken', accessToken, {
      httpOnly: true,
      maxAge: 15 * 60 * 1000,
      sameSite: 'strict',
    });
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60 * 1000,
      sameSite: 'strict',
    });
    return { accessToken, refreshToken, user };
  }

  @Post('verifyUser')
  async verifyUser(@Query('email') email: string) {
    return await this.authService.verifyUser(email);
  }

  @Post('sendPasswordResetOtp')
  async sendPasswordResetOtp(@Body('email') email: string) {
    console.log(email);
    return await this.authService.sendPasswordResetOtp(email);
  }
  @Post('resetPassword')
  async resetPassword(
    @Body('resetOtp') otpCode: string,
    @Body('password') password: string,
    @Body('confirmPassword') confirmPassword: string,
    @Query('email') email: string,
  ) {
    return await this.authService.resetPassword(
      otpCode,
      email,
      password,
      confirmPassword,
    );
  }
  @Post('logout')
  logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie('accessToken');
    res.clearCookie('refreshToken');
  }

  @Post('refresh')
  @UseGuards(RefreshAuthGuard)
  refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const accessToken = this.authService.refresh(req.user as UserEntity);
    res.cookie('accessToken', accessToken, {
      httpOnly: true,
      sameSite: 'strict',
      signed: true,
    });
    return accessToken;
  }
}
