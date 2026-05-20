import { EntityBase } from 'src/common/base/base.entity';
import { Column, Entity } from 'typeorm';

@Entity('cats')
export class Cat extends EntityBase {
  @Column()
  name: string;

  @Column({ type: 'int' })
  age: number;

  @Column()
  breed: string;
}
