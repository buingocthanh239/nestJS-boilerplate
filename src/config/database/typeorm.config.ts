import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions, TypeOrmOptionsFactory } from '@nestjs/typeorm';

@Injectable()
export class TypeOrmConfigService implements TypeOrmOptionsFactory {
  constructor(private readonly configService: ConfigService) {}

  createTypeOrmOptions(): TypeOrmModuleOptions {
    const databaseConfig = this.configService.get('database');
    return {
      type: databaseConfig.type as 'postgres',
      host: databaseConfig.host,
      port: databaseConfig.port,
      username: databaseConfig.username,
      password: databaseConfig.password,
      database: databaseConfig.database,
      synchronize: databaseConfig.synchronize,
      logging: databaseConfig.logging,
      autoLoadEntities: true,
      migrations: [__dirname + '/../../database/migrations/*{.ts,.js}'],
      migrationsRun: databaseConfig.migrationsRun,
    };
  }
}
