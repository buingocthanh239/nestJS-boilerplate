import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppUser } from './entities/app-user.entity';
import { AppUsersController } from './controllers/app-users.controller';
import { AppUsersService } from './services/app-users.service';
import { AppUsersRepository } from './repositories/app-users.repository';
import { OrganizationsModule } from '../organizations/organizations.module';

@Module({
  imports: [TypeOrmModule.forFeature([AppUser]), OrganizationsModule],
  controllers: [AppUsersController],
  providers: [AppUsersService, AppUsersRepository],
  exports: [AppUsersService],
})
export class AppUsersModule {}
