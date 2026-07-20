import type { Request, Response } from 'express';
import {
  Body,
  Controller,
  Get,
  HttpCode,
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
import { Throttle } from '@nestjs/throttler';

@Controller('auth')
export class AuthController {
  // Register - Login - VerifyUser - SendResetOtp - ResetPassword
  constructor(private readonly authService: AuthService) {}

  @Throttle({ auth: {} })
  @Post('register')
  async register(@Body() registerDto: RegisterRequestDto) {
    return await this.authService.register(registerDto);
  }

  @Throttle({ auth: {} })
  @HttpCode(200)
  @Post('login')
  async login(
    @Res({ passthrough: true }) res: Response,
    @Body() loginDto: LoginRequestDto,
  ) {
    const { accessToken, refreshToken, user } =
      await this.authService.login(loginDto);
    res.cookie('accessToken', accessToken, {
      httpOnly: true,
      signed: true,
      maxAge: 15 * 60 * 1000,
      sameSite: 'lax',
    });
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      signed: true,
      maxAge: 7 * 24 * 60 * 60 * 1000,
      sameSite: 'lax',
    });
    return { accessToken, refreshToken, user };
  }

  @Post('verifyUser')
  @HttpCode(200)
  async verifyUser(@Query('email') email: string) {
    return await this.authService.verifyUser(email);
  }

  @Post('logout')
  @HttpCode(200)
  logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie('accessToken');
    res.clearCookie('refreshToken');
  }

  @Post('refresh')
  @UseGuards(RefreshAuthGuard)
  refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const user = req.user as UserEntity;
    const accessToken = this.authService.refresh(user);
    res.cookie('accessToken', accessToken, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 15 * 60 * 1000,
      signed: true,
    });
    return {
      accessToken,
    };
  }
}
