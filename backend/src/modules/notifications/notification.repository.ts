import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateNotificationDto } from './dtos/create-notification.dto';
import { NotificationEntity } from './entities/notification.entity';
import { DbTransactionService } from '../db-transaction/db-transaction.service';

@Injectable()
export class NotificationRepository {
  constructor(
    @InjectRepository(NotificationEntity)
    private readonly notificationRepository: Repository<NotificationEntity>,
    private readonly uow: DbTransactionService,
  ) {}
  async create(notificationData: CreateNotificationDto) {
    const notification = this.getRepository().create(notificationData);
    return await this.getRepository().save(notification);
  }
  private getRepository() {
    return this.uow.client.manager.getRepository(NotificationEntity);
  }
}
