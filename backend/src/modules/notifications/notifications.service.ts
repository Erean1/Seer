import { MailerService } from '@nestjs-modules/mailer';
import {
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { UserService } from '../user/user.service';
import { ConfigService } from '@nestjs/config';
import { TwilioService } from './twilio.service';
import { NotificationSettingsRepository } from './notification-settings.repository';
import { CreateNotificationDto } from './dtos/create-notification.dto';
import { NotificationRepository } from './notification.repository';
import { UserEntity } from '../user/entities/user.entity';
@Injectable()
export class NotificationsService {
  constructor(
    @Inject('TWILIO') private readonly twilioService: TwilioService,
    @Inject(ConfigService) private readonly configService: ConfigService,
    private readonly mailService: MailerService,
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
    private readonly notificationSettingsRepository: NotificationSettingsRepository,
    private readonly notificationRepository: NotificationRepository,
  ) {}
  async sendNotification(
    serviceNames: string[],
    entityNames: { entityName: string; entityId: string }[],
    title: string,
    message: string,
  ) {
    // Transaction ŞART!
    let user: UserEntity | null = null;
    for (const entity of entityNames) {
      if (entity.entityName === 'user') {
        user = await this.userService.findById(entity.entityId);

        if (!user) {
          throw new NotFoundException({
            title: 'Notification Failed',
            message: 'User not found',
          });
        }
      }
      await this.notificationRepository.create({
        title,
        message,
        userId: entity.entityName === 'user' ? entity.entityId : undefined,
        teamId: entity.entityName === 'team' ? entity.entityId : undefined,
        siteId: entity.entityName === 'site' ? entity.entityId : undefined,
      });
    }
    if (user) {
      for (const serviceName of serviceNames) {
        if (serviceName === 'email') {
          await this.mailService.sendMail({
            to: user.email,
            text: message,
            subject: title,
          });
        }
        if (serviceName === 'message') {
          await this.twilioService.sendSms(user.phone, message);
        }
      }
    }
  }

  async create(notificationData: CreateNotificationDto) {
    return await this.notificationRepository.create(notificationData);
  }

  // Notification Settings
}
