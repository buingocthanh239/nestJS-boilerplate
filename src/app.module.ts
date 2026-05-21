import { Module, NestModule, MiddlewareConsumer } from '@nestjs/common';
import { VersionHeaderMiddleware } from './core/middlewares/version-header.middleware';

import { CheckHealthModule } from './modules/health-check/health-check.module';
import { CatModule } from './modules/cat/cat.module';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import databaseConfig from './config/database/database.config';
import appConfig from './config/app/app.config';

import { TypeOrmConfigService } from './config/database/typeorm.config';
import { ContextModule } from './core/context/context.module';
import { HttpClientModule } from './core/http/http-client.module';
import { HttpExceptionFilter } from './core/filters/http-exception.filter';
import { TransformInterceptor } from './core/interceptors/transform.interceptor';
import { LoggerModule } from './core/logger/logger.module';
import { VersionModule } from './modules/version/version.module';
import { ActivityDashboardModule } from './modules/activity-dashboard/activity-dashboard.module';
import { OrganizationsModule } from './modules/organizations/organizations.module';
import { FeaturesModule } from './modules/features/features.module';
import { AppUsersModule } from './modules/app-users/app-users.module';
import { UserSessionsModule } from './modules/user-sessions/user-sessions.module';
import { ActivityEventsModule } from './modules/activity-events/activity-events.module';
import { ActivityDailySummaryModule } from './modules/activity-daily-summary/activity-daily-summary.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [databaseConfig, appConfig],
      envFilePath: [`.env.${process.env.NODE_ENV || 'development'}`, '.env'],
    }),
    TypeOrmModule.forRootAsync({
      useClass: TypeOrmConfigService,
    }),
    ContextModule,
    LoggerModule,
    HttpClientModule,
    CheckHealthModule,
    VersionModule,

    //  api module
    CatModule,
    OrganizationsModule,
    FeaturesModule,
    AppUsersModule,
    UserSessionsModule,
    ActivityEventsModule,
    ActivityDailySummaryModule,
    ActivityDashboardModule,
  ],
  providers: [
    {
      provide: 'APP_FILTER',
      useClass: HttpExceptionFilter,
    },
    {
      provide: 'APP_INTERCEPTOR',
      useClass: TransformInterceptor,
    },
  ],
  controllers: [],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(VersionHeaderMiddleware).forRoutes('*');
  }
}
