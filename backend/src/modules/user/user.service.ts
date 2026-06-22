import { Injectable } from '@nestjs/common';
import { CreateUserDto } from './dtos/create-user.dto';
import { UserRepository } from './user.repository';

@Injectable()
export class UserService {
  constructor(private readonly userRepository: UserRepository) {}

  async createUser(userData: CreateUserDto) {
    return await this.userRepository.createUser(userData);
  }

  async findByEmail(email: string) {
    return await this.userRepository.findByEmail(email);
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
}
