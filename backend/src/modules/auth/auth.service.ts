import {
  BadRequestException,
  ConflictException,
  forwardRef,
  Inject,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { UserService } from '../user/user.service';
import { RegisterRequestDto } from './dtos/register.request.dto';
import bcrypt from 'bcrypt';
import { LoginRequestDto } from './dtos/login.request.dto';
import { TokenService } from './token.service';
import { UserEntity } from '../user/entities/user.entity';
import { LoginResponseDto } from './dtos/login.response.dto';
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
          `Verify your account click here -> http://localhost:5173/verifyUser?email=${registerDto.email}.`,
        );
        return newUser;
      });
      return createdUser;
    } catch (err) {
      throw new InternalServerErrorException({
        title: 'Registeration failed',
        message: 'Registeration failed',
      });
    }
  }

  private async validateUserRegister(registerData: RegisterRequestDto) {
    if (registerData.password !== registerData.confirmPassword) {
      throw new BadRequestException({
        title: 'Validation Failed',
        message: "Passwords doesn't match",
      });
    }
    const emailIsExists = await this.userService.findByEmail(
      registerData.email,
    );
    if (emailIsExists) {
      throw new ConflictException({
        title: 'Registeration Failed',
        message: 'User already exists',
      });
    }

    const usernameIsExists = await this.userService.findByUsername(
      registerData.username,
    );

    if (usernameIsExists) {
      throw new ConflictException({
        title: 'Registeration Failed',
        message: 'User already exists',
      });
    }
  }

  // Login
  async login(loginDto: LoginRequestDto): Promise<LoginResponseDto> {
    const user = await this.validateUserLogin(loginDto);
    const accessToken = this.tokenService.generateAccessToken({
      sub: user.id,
      username: user.id,
      email: user.email,
      role: user.role,
    });
    const refreshToken = this.tokenService.generateRefreshToken(user.id);
    const refreshTokenHash = await bcrypt.hash(refreshToken, 10);
    await this.tokenService.updateRefreshToken(user.id, refreshTokenHash);
    return {
      accessToken,
      refreshToken,
      user: {
        username: user.username,
        email: user.email,
        avatarUrl: user.avatarUrl,
        role: user.role,
      },
    };
  }

  private async validateUserLogin(data: LoginRequestDto): Promise<UserEntity> {
    const user = await this.userService.validateUserExits(data.email, 'Login');
    const isPasswordsMatch = await bcrypt.compare(
      data.password,
      user.passwordHash,
    );
    if (!isPasswordsMatch) {
      throw new UnauthorizedException({
        title: 'Validation failed',
        message: 'Invalid email or password',
      });
    }
    return user;
  }

  // Verify User
  async verifyUser(email: string) {
    const user = await this.userService.validateUserExits(
      email,
      'Verification',
    );
    if (user.isVerified === true) {
      throw new BadRequestException({
        title: 'Verification failed',
        message: 'User already verified',
      });
    }
    return await this.userService.updateUserVerify(user.id);
  }

  // Refresh
  refresh(user: UserEntity) {
    const accessToken = this.tokenService.generateAccessToken({
      sub: user.id,
      email: user.email,
      username: user.username,
      role: user.role,
    });
    return accessToken;
  }
}
