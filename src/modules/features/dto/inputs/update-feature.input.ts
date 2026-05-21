import { PartialType } from '@nestjs/swagger';
import { CreateFeatureInput } from './create-feature.input';

export class UpdateFeatureInput extends PartialType(CreateFeatureInput) {}
