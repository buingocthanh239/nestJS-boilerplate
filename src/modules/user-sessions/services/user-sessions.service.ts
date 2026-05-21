import { Injectable, NotFoundException } from '@nestjs/common';
import { AppLogger } from 'src/core/logger/app-logger.service';
import { AppUsersService } from '../../app-users/services/app-users.service';
import { UserSessionsRepository } from '../repositories/user-sessions.repository';
import { CreateUserSessionInput } from '../dto/inputs/create-user-session.input';
import { EndUserSessionInput } from '../dto/inputs/end-user-session.input';
import { UserSessionOutput } from '../dto/outputs/user-session.output';

@Injectable()
export class UserSessionsService {
  private readonly logger: ReturnType<AppLogger['forContext']>;

  constructor(
    private readonly userSessionsRepository: UserSessionsRepository,
    private readonly appUsersService: AppUsersService,
    private readonly appLogger: AppLogger,
  ) {
    this.logger = appLogger.forContext(UserSessionsService.name);
  }

  async create(dto: CreateUserSessionInput): Promise<UserSessionOutput> {
    this.logger.log('Creating user session', {
      userId: dto.userId,
      orgId: dto.orgId,
    });

    await this.appUsersService.findOne(dto.userId);

    const session = this.userSessionsRepository.create({
      ...dto,
      startedAt: new Date(),
    });
    const saved = await this.userSessionsRepository.save(session);
    return UserSessionOutput.fromEntity(saved);
  }

  async findOne(id: string): Promise<UserSessionOutput> {
    const session = await this.userSessionsRepository.findOneBy({ id });
    if (!session) {
      throw new NotFoundException(`UserSession with ID ${id} not found`);
    }
    return UserSessionOutput.fromEntity(session);
  }

  async endSession(
    id: string,
    dto: EndUserSessionInput,
  ): Promise<UserSessionOutput> {
    const session = await this.userSessionsRepository.findOneBy({ id });
    if (!session) {
      throw new NotFoundException(`UserSession with ID ${id} not found`);
    }

    const endedAt = dto.endedAt ? new Date(dto.endedAt) : new Date();
    const durationSeconds = Math.floor(
      (endedAt.getTime() - session.startedAt.getTime()) / 1000,
    );

    session.endedAt = endedAt;
    session.durationSeconds = durationSeconds;

    const updated = await this.userSessionsRepository.save(session);
    return UserSessionOutput.fromEntity(updated);
  }
}
