import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserEntity } from './entities/user.entity';
import { CreateUserDto } from './dtos/create-user.dto';
import { Injectable } from '@nestjs/common';

@Injectable()
export class UserRepository {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
  ) {}
  async getUser(userId: string) {
    return await this.userRepository.findOne({ where: { id: userId } });
  }
  async createUser(userData: CreateUserDto) {
    const newUser = this.userRepository.create(userData);
    return await this.userRepository.save(newUser);
  }
  async findByEmail(email: string) {
    return await this.userRepository.findOne({ where: { email } });
  }
  async findById(id: string) {
    return await this.userRepository.findOne({ where: { id } });
  }
  async updateRefreshToken(userId: string, refreshTokenHash: string) {
    return await this.userRepository.update(userId, { refreshTokenHash });
  }
  async updateUserVerify(userId: string) {
    return await this.userRepository.update(userId, { isVerified: true });
  }
  async updateUserResetOtp(userId: string, resetOtp: string, expireDate: Date) {
    return await this.userRepository.update(userId, {
      resetOtp,
      resetOtpExpireAt: expireDate,
    });
  }
  async updateUserPassword(userId: string, passwordHash: string) {
    return await this.userRepository.update(userId, {
      passwordHash,
      resetOtp: '',
      resetOtpExpireAt: null,
    });
  }
  async updateUserAvatar(userId: string, fileName: string) {
    return await this.userRepository.update(userId, { avatarUrl: fileName });
  }
}
