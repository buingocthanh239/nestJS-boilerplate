import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserSession } from './entities/user-session.entity';
import { UserSessionsController } from './controllers/user-sessions.controller';
import { UserSessionsService } from './services/user-sessions.service';
import { UserSessionsRepository } from './repositories/user-sessions.repository';
import { AppUsersModule } from '../app-users/app-users.module';

@Module({
  imports: [TypeOrmModule.forFeature([UserSession]), AppUsersModule],
  controllers: [UserSessionsController],
  providers: [UserSessionsService, UserSessionsRepository],
  exports: [UserSessionsService],
})
export class UserSessionsModule {}
