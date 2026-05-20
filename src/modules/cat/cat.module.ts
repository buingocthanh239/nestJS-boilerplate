import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CatController } from './controllers/cat.controller';
import { Cat } from './entities/cat.entity';
import { CatService } from './services/cat.service';
import { CatRepository } from './repositories/cat.repository';

@Module({
  imports: [TypeOrmModule.forFeature([Cat])],
  controllers: [CatController],
  providers: [CatService, CatRepository],
})
export class CatModule {}
