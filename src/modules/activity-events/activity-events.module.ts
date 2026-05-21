import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ActivityEvent } from './entities/activity-event.entity';
import { ActivityEventsController } from './controllers/activity-events.controller';
import { ActivityEventsService } from './services/activity-events.service';
import { ActivityEventRepository } from './repositories/activity-event.repository';
import { UserSessionsModule } from '../user-sessions/user-sessions.module';
import { FeaturesModule } from '../features/features.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([ActivityEvent]),
    UserSessionsModule,
    FeaturesModule,
  ],
  controllers: [ActivityEventsController],
  providers: [ActivityEventsService, ActivityEventRepository],
  exports: [ActivityEventRepository],
})
export class ActivityEventsModule {}
