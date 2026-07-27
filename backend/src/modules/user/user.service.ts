import {
  BadRequestException,
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateUserDto } from './dtos/create-user.dto';
import { UserRepository } from './user.repository';
import bcrypt from 'bcrypt';
import { MailerService } from '@nestjs-modules/mailer';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class UserService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly mailService: MailerService,

    @Inject(forwardRef(() => NotificationsService))
    private readonly notificationsService: NotificationsService,
  ) {}
  async getUser(userId: string) {
    return this.userRepository.getUser(userId);
  }
  async createUser(userData: CreateUserDto) {
    return await this.userRepository.createUser(userData);
  }

  async findByEmail(email: string) {
    return await this.userRepository.findByEmail(email);
  }
  async findByUsername(username: string) {
    return await this.userRepository.findByUsername(username);
  }
  async findById(id: string) {
    return await this.userRepository.findById(id);
  }
  async updateRefreshToken(userId: string, refreshTokenHash: string) {
    return await this.userRepository.updateRefreshToken(
      userId,
      refreshTokenHash,
    );
  }
  async updateUserVerify(userId: string) {
    return await this.userRepository.updateUserVerify(userId);
  }
  async updateUserResetOtp(userId: string, resetOtp: string, expireDate: Date) {
    return await this.userRepository.updateUserResetOtp(
      userId,
      resetOtp,
      expireDate,
    );
  }
  async updateUserPassword(userId: string, passwordHash: string) {
    return await this.userRepository.updateUserPassword(userId, passwordHash);
  }
  async updateUserAvatar(userId: string, fileName: string) {
    return await this.userRepository.updateUserAvatar(userId, fileName);
  }

  // Password Reset
  async sendPasswordResetOtp(email: string): Promise<number> {
    const user = await this.validateUserExits(email, 'Send Password Reset Otp');
    const otpCode = Math.floor(Math.random() * (9999 - 1000 + 1)) + 1000;
    try {
      await this.mailService.sendMail({
        to: email,
        subject: 'Reset Password Otp',
        text: `Reset OTP is ${otpCode}`,
      });
    } catch (err) {
      console.error(err);
    }
    const expireDate = new Date();
    expireDate.setMinutes(expireDate.getMinutes() + 15);

    await this.updateUserResetOtp(user.id, otpCode.toString(), expireDate);
    return otpCode;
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

    const user = await this.validateUserExits(email, 'Reset Password');

    if (user.resetOtp !== resetOtp) {
      throw new BadRequestException("Otp Codes doesn't match");
    }
    if (user.resetOtpExpireAt && user.resetOtpExpireAt < new Date()) {
      throw new BadRequestException('Otp Code expired try again');
    }
    const passwordHash = await bcrypt.hash(password, 10);
    return await this.updateUserPassword(user.id, passwordHash);
  }

  // userIsExists
  async validateUserExits(email: string, operation?: string) {
    const userIsExists = await this.findByEmail(email);
    if (!userIsExists) {
      throw new NotFoundException({
        title: `${operation} Failed`,
        message: 'User Not Found',
      });
    }
    return userIsExists;
  }
}
