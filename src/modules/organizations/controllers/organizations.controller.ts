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
import { OrganizationsService } from '../services/organizations.service';
import { CreateOrganizationInput } from '../dto/inputs/create-organization.input';
import { UpdateOrganizationInput } from '../dto/inputs/update-organization.input';
import { FindOrganizationsInput } from '../dto/inputs/find-organizations.input';
import { OrganizationOutput } from '../dto/outputs/organization.output';
import { CustomApiSuccessResponse } from 'src/core/docs/decorators/custom-api-success-response.decorator';
import { CustomApiPaginationResponse } from 'src/core/docs/decorators/custom-api-pagination-response.decorator';

@ApiTags('organizations')
@Controller('v1/organizations')
export class OrganizationsController {
  constructor(private readonly organizationsService: OrganizationsService) {}

  @CustomApiSuccessResponse({
    description: 'Organization created successfully',
    summary: 'Create an organization',
    dataModel: OrganizationOutput,
    status: HttpStatus.CREATED,
  })
  @Post()
  create(@Body() dto: CreateOrganizationInput) {
    return this.organizationsService.create(dto);
  }

  @CustomApiPaginationResponse({
    description: 'List of organizations',
    summary: 'Get all organizations',
    dataModel: OrganizationOutput,
    status: HttpStatus.OK,
  })
  @Get()
  findAll(@Query() query: FindOrganizationsInput) {
    return this.organizationsService.findAll(query);
  }

  @CustomApiSuccessResponse({
    description: 'Organization found',
    summary: 'Get an organization by id',
    dataModel: OrganizationOutput,
    status: HttpStatus.OK,
  })
  @ApiNotFoundResponse({ description: 'Organization not found' })
  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.organizationsService.findOne(id);
  }

  @CustomApiSuccessResponse({
    description: 'Organization updated successfully',
    summary: 'Update an organization',
    dataModel: OrganizationOutput,
    status: HttpStatus.OK,
  })
  @ApiNotFoundResponse({ description: 'Organization not found' })
  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateOrganizationInput,
  ) {
    return this.organizationsService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete an organization' })
  @ApiNoContentResponse({ description: 'Organization deleted successfully' })
  @ApiNotFoundResponse({ description: 'Organization not found' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.organizationsService.remove(id);
  }
}
