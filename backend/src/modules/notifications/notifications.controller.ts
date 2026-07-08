import { Controller, Param, Patch } from '@nestjs/common';

@Controller('/api/v1/users/:userId/notifications/settings')
export class NotificationsController {
  @Patch()
  async notificationSettings(
    @Param('userId') userId: string,
    updateNotificationSettingsDto,
  ) {}
}
