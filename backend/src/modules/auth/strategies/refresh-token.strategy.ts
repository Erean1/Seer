import { PassportStrategy } from '@nestjs/passport';
import { Request } from 'express';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { TokenService } from '../token.service';
import { UserService } from 'src/modules/user/user.service';
import { Injectable, UnauthorizedException } from '@nestjs/common';

@Injectable()
export class RefreshTokenStrategy extends PassportStrategy(
  Strategy,
  'jwt-refresh',
) {
  constructor(
    private readonly tokenService: TokenService,
    private readonly userService: UserService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req: Request) => {
          if (req && req.signedCookies) {
            return req.signedCookies.refreshToken;
          }
        },
      ]),
      ignoreExpiration: false,
      secretOrKey: process.env.REFRESH_SECRET || '',
      passReqToCallback: true,
    });
  }
  async validate(req: Request, payload: { sub: string }) {
    const token = req.signedCookies.refreshToken as string;
    if (!token) {
      throw new UnauthorizedException('Refresh token bulunamadı');
    }
    const user = await this.userService.findById(payload.sub);
    if (!user) {
      throw new UnauthorizedException('User Not Found');
    }

    const isMatch = await this.tokenService.verifyRefreshToken(
      token,
      user?.refreshTokenHash,
    );
    if (!isMatch) throw new UnauthorizedException('Invalid refresh token');
    return user;
  }
}
