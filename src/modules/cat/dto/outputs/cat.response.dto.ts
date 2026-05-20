import { ApiProperty } from '@nestjs/swagger';
import { Cat } from '../../entities/cat.entity';

export class CatResponseDto {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  id: string;

  @ApiProperty({ example: 'Fluffy' })
  name: string;

  @ApiProperty({ example: 3 })
  age: number;

  @ApiProperty({ example: 'Persian' })
  breed: string;

  constructor(cat: Cat) {
    this.id = cat.id;
    this.name = cat.name;
    this.age = cat.age;
    this.breed = cat.breed;
  }

  static fromEntity(cat: Cat): CatResponseDto {
    return new CatResponseDto(cat);
  }

  static fromEntities(cats: Cat[]): CatResponseDto[] {
    return cats.map((cat) => new CatResponseDto(cat));
  }
}
