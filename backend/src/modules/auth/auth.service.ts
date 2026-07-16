import {
  BadRequestException,
  ConflictException,
  forwardRef,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { UserService } from '../user/user.service';
import { RegisterRequestDto } from './dtos/register.request.dto';
import bcrypt from 'bcrypt';
import { LoginRequestDto } from './dtos/login.request.dto';
import { TokenService } from './token.service';
import { UserEntity } from '../user/entities/user.entity';
import { LoginResponseDto } from './dtos/login.response.dto';
import { RegisterResponseDto } from './dtos/register.response.dto';
import { NotificationsService } from '../notifications/notifications.service';
import { DbTransactionService } from '../db-transaction/db-transaction.service';
@Injectable()
export class AuthService {
  constructor(
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
    private readonly notificationsService: NotificationsService,
    private readonly tokenService: TokenService,
    private readonly uow: DbTransactionService,
  ) {}
  // Register
  async register(registerDto: RegisterRequestDto) {
    await this.validateUserRegister(registerDto);

    const hashedPw = await bcrypt.hash(registerDto.password, 10);

    try {
      const createdUser = await this.uow.transactional(async () => {
        const newUser = await this.userService.createUser({
          email: registerDto.email,
          username: registerDto.username,
          passwordHash: hashedPw,
          phone: registerDto.phone,
        });
        await this.notificationsService.sendNotification(
          ['email'],
          [{ entityName: 'user', entityId: newUser.id }],
          'Registered Successfully!',
          `Hesabınızı onaylamak için http://localhost:3000/api/v1/auth/verifyUser?email=${registerDto.email} tıklayın.`,
        );
        return newUser;
      });
      return createdUser;
    } catch (err) {
      throw new InternalServerErrorException('Kullanıcı Oluşturulamadı');
    }
  }

  private async validateUserRegister(registerData: RegisterRequestDto) {
    if (registerData.password !== registerData.confirmPassword) {
      throw new UnprocessableEntityException("Passwords doesn't match");
    }
    const isExists = await this.userService.findByEmail(registerData.email);
    if (isExists) {
      throw new ConflictException('User with this email already exists');
    }
  }

  // Login
  async login(loginDto: LoginRequestDto): Promise<LoginResponseDto> {
    const user = await this.validateUserLogin(loginDto);
    const accessToken = await this.tokenService.generateAccessToken({
      sub: user.id,
      email: user.email,
    });
    const refreshToken = await this.tokenService.generateRefreshToken(user.id);
    const refreshTokenHash = await bcrypt.hash(refreshToken, 10);
    await this.tokenService.updateRefreshToken(user.id, refreshTokenHash);
    return {
      accessToken,
      refreshToken,
      user: {
        username: user.username,
        email: user.email,
        avatarUrl: user.avatarUrl,
      },
    };
  }

  private async validateUserLogin(data: LoginRequestDto): Promise<UserEntity> {
    const user = await this.userService.findByEmail(data.email);
    if (!user) {
      throw new UnauthorizedException('User Not Found');
    }
    const isPasswordsMatch = await bcrypt.compare(
      data.password,
      user.passwordHash,
    );
    if (!isPasswordsMatch) {
      throw new UnauthorizedException("Passwords doesn't match");
    }
    return user;
  }

  // Verify User
  async verifyUser(email: string) {
    const user = await this.validateUserExits(email);
    if (user.isVerified === true) {
      throw new BadRequestException('User already verified');
    }
    return await this.userService.updateUserVerify(user.id);
  }

  // userIsExists
  async validateUserExits(email: string) {
    const userIsExists = await this.userService.findByEmail(email);
    if (!userIsExists) {
      throw new NotFoundException('User Not Found');
    }
    return userIsExists;
  }

  // Refresh
  async refresh(user: UserEntity) {
    const accessToken = await this.tokenService.generateAccessToken({
      sub: user.id,
      email: user.email,
      username: user.username,
    });
    return accessToken;
  }
}
