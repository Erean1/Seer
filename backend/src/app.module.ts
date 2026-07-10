import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthModule } from './modules/auth/auth.module';
import { UserModule } from './modules/user/user.module';
import { TeamModule } from './modules/team/team.module';
import { SiteModule } from './modules/site/site.module';
import { UserEntity } from './modules/user/entities/user.entity';
import { TeamEntity } from './modules/team/entities/team.entity';
import { TeamMemberEntity } from './modules/team/entities/team-member.entity';
import { SiteEntity } from './modules/site/entities/site.entity';
import { MailerModule } from '@nestjs-modules/mailer';
import {
  hours,
  minutes,
  ThrottlerGuard,
  ThrottlerModule,
} from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { ScheduleModule } from '@nestjs/schedule';
import { MonitorModule } from './modules/monitor/monitor.module';
import { SiteLogModule } from './modules/site-log/site-log.module';
import { SiteLogEntity } from './modules/site-log/entities/site-log.entity';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { NotificationEntity } from './modules/notifications/entities/notification.entity';
import { NotificationSettingsEntity } from './modules/notifications/entities/notification-settings.entity';
import { DbTransactionModule } from './modules/db-transaction/db-transaction.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: '.env' }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        return {
          type: 'postgres',
          host: configService.get<string>('DB_HOST'),
          port: configService.get<number>('DB_PORT'),
          username: configService.get<string>('DB_USERNAME'),
          password: configService.get<string>('DB_PASSWORD'),
          database: configService.get<string>('DB_NAME'),
          entities: [
            UserEntity,
            TeamEntity,
            TeamMemberEntity,
            SiteEntity,
            SiteLogEntity,
            NotificationEntity,
            NotificationSettingsEntity,
          ],
          synchronize: true,
        };
      },
    }),
    MailerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        transport: {
          host: configService.get<string>('MAIL_HOST'),
          port: configService.get<string>('MAIL_PORT') || 587,
          auth: {
            user: configService.get<string>('MAIL_USER'),
            pass: configService.get<string>('MAIL_PASS'),
          },
        },
        defaults: {
          from: 'SeerTeam@example.com',
        },
      }),
    }),
    ThrottlerModule.forRoot({
      throttlers: [
        {
          name: 'global',
          ttl: minutes(1),
          limit: 1000,
        },
        {
          name: 'auth',
          ttl: hours(1),
          limit: 10,
        },
        {
          name: 'read',
          ttl: minutes(30),
          limit: 30,
        },
        {
          name: 'write',
          ttl: minutes(1),
          limit: 10,
        },
      ],
    }),
    AuthModule,
    UserModule,
    TeamModule,
    SiteModule,
    MonitorModule,
    ScheduleModule.forRoot(),
    SiteLogModule,
    NotificationsModule,
    DbTransactionModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
