import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { UserService } from '../user/user.service';
import { RegisterRequestDto } from './dtos/register.request.dto';
import bcrypt from 'bcrypt';
import { MailerService } from '@nestjs-modules/mailer';
import { LoginRequestDto } from './dtos/login.request.dto';
import { TokenService } from './token.service';
import { UserEntity } from '../user/entities/user.entity';
import { LoginResponseDto } from './dtos/login.response.dto';
import { RegisterResponseDto } from './dtos/register.response.dto';
@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly mailerService: MailerService,
    private readonly tokenService: TokenService,
  ) {}
  // Register
  async register(
    registerDto: RegisterRequestDto,
  ): Promise<RegisterResponseDto> {
    await this.validateUserRegister(registerDto);

    const hashedPw = await bcrypt.hash(registerDto.password, 10);

    let user: UserEntity;
    try {
      user = await this.userService.createUser({
        email: registerDto.email,
        username: registerDto.username,
        passwordHash: hashedPw,
      });
    } catch (err) {
      throw new InternalServerErrorException('Kullanıcı Oluşturulamadı');
    }

    await this.mailerService.sendMail({
      to: registerDto.email,
      subject: 'Welcome Seer <3',
      text: `Hesabınızı onaylamak için http://localhost:3000/api/v1/auth/verifyUser?email=${registerDto.email} tıklayın.`,
    });
    return { user };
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

  // Password Reset
  async sendPasswordResetOtp(email: string) {
    const user = await this.validateUserExits(email);
    const otpCode = Math.floor(Math.random() * (9999 - 1000 + 1)) + 1000;
    try {
      await this.mailerService.sendMail({
        to: email,
        subject: 'Reset Password Otp',
        text: `Reset OTP is ${otpCode}`,
      });
    } catch (err) {
      console.error(err);
    }
    const expireDate = new Date();
    expireDate.setMinutes(expireDate.getMinutes() + 15);

    return await this.userService.updateUserResetOtp(
      user.id,
      otpCode.toString(),
      expireDate,
    );
  }

  async resetPassword(
    resetOtp: string,
    email: string,
    password: string,
    confirmPassword: string,
  ) {
    if (password !== confirmPassword) {
      throw new BadRequestException("Passwords doen't match");
    }

    const user = await this.validateUserExits(email);

    if (user.resetOtp !== resetOtp) {
      throw new BadRequestException("Otp Codes doesn't match");
    }
    if (user.resetOtpExpireAt && user.resetOtpExpireAt < new Date()) {
      throw new BadRequestException('Otp Code expired try again');
    }
    const passwordHash = await bcrypt.hash(password, 10);
    return await this.userService.updateUserPassword(user.id, passwordHash);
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
