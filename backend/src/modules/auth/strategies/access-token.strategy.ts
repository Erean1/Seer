import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Request } from 'express';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UserService } from 'src/modules/user/user.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt-access') {
  constructor(private readonly userService: UserService) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req: Request) => req.signedCookies.accessToken as string,
        ExtractJwt.fromAuthHeaderAsBearerToken(),
      ]),
      ignoreExpiration: false,
      secretOrKey: process.env.ACCESS_SECRET || '',
    });
  }

  async validate(payload: { sub: string; email: string; username: string }) {
    const user = await this.userService.findById(payload.sub);
    if (!user) throw new UnauthorizedException('User Not Found');
    return {
      id: user?.id,
      email: user?.email,
      username: user?.username,
      role: user?.role,
      isVerified: user?.isVerified,
    };
  }
}
