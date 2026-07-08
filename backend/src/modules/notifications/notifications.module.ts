import { forwardRef, Module } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { UserModule } from '../user/user.module';
import { TwilioService } from './twilio.service';
import { NotificationsController } from './notifications.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NotificationEntity } from './entities/notification.entity';
import { NotificationSettingsEntity } from './entities/notification-settings.entity';
import { NotificationSettingsRepository } from './notification-settings.repository';
import { NotificationRepository } from './notification.repository';

@Module({
  imports: [
    TypeOrmModule.forFeature([NotificationEntity, NotificationSettingsEntity]),
    forwardRef(() => UserModule),
  ],
  providers: [
    NotificationsService,
    NotificationSettingsRepository,
    NotificationRepository,
    { provide: 'TWILIO', useClass: TwilioService },
  ],
  exports: [NotificationsService],
  controllers: [NotificationsController],
})
export class NotificationsModule {}
