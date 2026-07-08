import { forwardRef, Module } from '@nestjs/common';
import { UserService } from './user.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserEntity } from './entities/user.entity';
import { UserRepository } from './user.repository';
import { UserController } from './user.controller';
import { ProfileService } from './profile.service';
import { AuthModule } from '../auth/auth.module';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard } from '@nestjs/throttler';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [
    forwardRef(() => AuthModule),
    TypeOrmModule.forFeature([UserEntity]),
    forwardRef(() => NotificationsModule),
  ],
  providers: [
    UserService,
    UserRepository,
    ProfileService,
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
  exports: [UserService],
  controllers: [UserController],
})
export class UserModule {}
