import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { NotificationSettingsEntity } from './entities/notification-settings.entity';
import { Repository } from 'typeorm';

@Injectable()
export class NotificationSettingsRepository {
  constructor(
    @InjectRepository(NotificationSettingsEntity)
    private readonly notificationSettingsRepository: Repository<NotificationSettingsEntity>,
  ) {}

  async create(userId: string) {
    const userSettings = this.notificationSettingsRepository.create({
      userId,
    });
    return await this.notificationSettingsRepository.save(userSettings);
  }

  async getUserSettings(userId: string) {
    return await this.notificationSettingsRepository.findOne({
      where: { userId },
    });
  }
}
