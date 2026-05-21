import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiNoContentResponse,
  ApiNotFoundResponse,
} from '@nestjs/swagger';
import { AppUsersService } from '../services/app-users.service';
import { CreateAppUserInput } from '../dto/inputs/create-app-user.input';
import { UpdateAppUserInput } from '../dto/inputs/update-app-user.input';
import { FindAppUsersInput } from '../dto/inputs/find-app-users.input';
import { AppUserOutput } from '../dto/outputs/app-user.output';
import { CustomApiSuccessResponse } from 'src/core/docs/decorators/custom-api-success-response.decorator';
import { CustomApiPaginationResponse } from 'src/core/docs/decorators/custom-api-pagination-response.decorator';

@ApiTags('app-users')
@Controller('v1/app-users')
export class AppUsersController {
  constructor(private readonly appUsersService: AppUsersService) {}

  @CustomApiSuccessResponse({
    description: 'App user created successfully',
    summary: 'Create an app user',
    dataModel: AppUserOutput,
    status: HttpStatus.CREATED,
  })
  @Post()
  create(@Body() dto: CreateAppUserInput) {
    return this.appUsersService.create(dto);
  }

  @CustomApiPaginationResponse({
    description: 'List of app users',
    summary: 'Get all app users',
    dataModel: AppUserOutput,
    status: HttpStatus.OK,
  })
  @Get()
  findAll(@Query() query: FindAppUsersInput) {
    return this.appUsersService.findAll(query);
  }

  @CustomApiSuccessResponse({
    description: 'App user found',
    summary: 'Get an app user by id',
    dataModel: AppUserOutput,
    status: HttpStatus.OK,
  })
  @ApiNotFoundResponse({ description: 'App user not found' })
  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.appUsersService.findOne(id);
  }

  @CustomApiSuccessResponse({
    description: 'App user updated successfully',
    summary: 'Update an app user',
    dataModel: AppUserOutput,
    status: HttpStatus.OK,
  })
  @ApiNotFoundResponse({ description: 'App user not found' })
  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateAppUserInput,
  ) {
    return this.appUsersService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete an app user' })
  @ApiNoContentResponse({ description: 'App user deleted successfully' })
  @ApiNotFoundResponse({ description: 'App user not found' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.appUsersService.remove(id);
  }
}
