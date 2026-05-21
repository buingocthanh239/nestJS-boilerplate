import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  ParseUUIDPipe,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiNotFoundResponse } from '@nestjs/swagger';
import { UserSessionsService } from '../services/user-sessions.service';
import { CreateUserSessionInput } from '../dto/inputs/create-user-session.input';
import { EndUserSessionInput } from '../dto/inputs/end-user-session.input';
import { UserSessionOutput } from '../dto/outputs/user-session.output';
import { CustomApiSuccessResponse } from 'src/core/docs/decorators/custom-api-success-response.decorator';

@ApiTags('user-sessions')
@Controller('v1/user-sessions')
export class UserSessionsController {
  constructor(private readonly userSessionsService: UserSessionsService) {}

  @CustomApiSuccessResponse({
    description: 'Session created successfully',
    summary: 'Create a user session',
    dataModel: UserSessionOutput,
    status: HttpStatus.CREATED,
  })
  @Post()
  create(@Body() dto: CreateUserSessionInput) {
    return this.userSessionsService.create(dto);
  }

  @CustomApiSuccessResponse({
    description: 'Session found',
    summary: 'Get a user session by id',
    dataModel: UserSessionOutput,
    status: HttpStatus.OK,
  })
  @ApiNotFoundResponse({ description: 'Session not found' })
  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.userSessionsService.findOne(id);
  }

  @CustomApiSuccessResponse({
    description: 'Session ended successfully',
    summary: 'End a user session',
    dataModel: UserSessionOutput,
    status: HttpStatus.OK,
  })
  @ApiNotFoundResponse({ description: 'Session not found' })
  @Patch(':id/end')
  endSession(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: EndUserSessionInput,
  ) {
    return this.userSessionsService.endSession(id, dto);
  }
}
