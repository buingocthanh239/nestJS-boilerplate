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
import { FeaturesService } from '../services/features.service';
import { CreateFeatureInput } from '../dto/inputs/create-feature.input';
import { UpdateFeatureInput } from '../dto/inputs/update-feature.input';
import { FindFeaturesInput } from '../dto/inputs/find-features.input';
import { FeatureOutput } from '../dto/outputs/feature.output';
import { CustomApiSuccessResponse } from 'src/core/docs/decorators/custom-api-success-response.decorator';
import { CustomApiPaginationResponse } from 'src/core/docs/decorators/custom-api-pagination-response.decorator';

@ApiTags('features')
@Controller('v1/features')
export class FeaturesController {
  constructor(private readonly featuresService: FeaturesService) {}

  @CustomApiSuccessResponse({
    description: 'Feature created successfully',
    summary: 'Create a feature',
    dataModel: FeatureOutput,
    status: HttpStatus.CREATED,
  })
  @Post()
  create(@Body() dto: CreateFeatureInput) {
    return this.featuresService.create(dto);
  }

  @CustomApiPaginationResponse({
    description: 'List of features',
    summary: 'Get all features',
    dataModel: FeatureOutput,
    status: HttpStatus.OK,
  })
  @Get()
  findAll(@Query() query: FindFeaturesInput) {
    return this.featuresService.findAll(query);
  }

  @CustomApiSuccessResponse({
    description: 'Feature found',
    summary: 'Get a feature by id',
    dataModel: FeatureOutput,
    status: HttpStatus.OK,
  })
  @ApiNotFoundResponse({ description: 'Feature not found' })
  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.featuresService.findOne(id);
  }

  @CustomApiSuccessResponse({
    description: 'Feature updated successfully',
    summary: 'Update a feature',
    dataModel: FeatureOutput,
    status: HttpStatus.OK,
  })
  @ApiNotFoundResponse({ description: 'Feature not found' })
  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateFeatureInput,
  ) {
    return this.featuresService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a feature' })
  @ApiNoContentResponse({ description: 'Feature deleted successfully' })
  @ApiNotFoundResponse({ description: 'Feature not found' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.featuresService.remove(id);
  }
}
