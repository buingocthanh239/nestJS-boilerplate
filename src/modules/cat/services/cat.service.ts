import { Injectable, NotFoundException } from '@nestjs/common';
import { CatRepository } from '../repositories/cat.repository';
import { CreateCatDto } from '../dto/inputs/create-cat.dto';
import { FindAllCatsDto } from '../dto/inputs/find-all-cats.dto';
import { CatResponseDto } from '../dto/outputs/cat.response.dto';
import { PaginationDataResponse } from 'src/common/base/response';
import { UpdateCatDto } from '../dto/inputs/update-cat.dto';
import { AppLogger } from 'src/core/logger/app-logger.service';
import { CAT_NOT_FOUND } from 'src/common/errors/message.error';

@Injectable()
export class CatService {
  private logger: ReturnType<AppLogger['forContext']>;
  constructor(
    private readonly appLogger: AppLogger,
    private readonly catRepository: CatRepository,
  ) {
    this.logger = this.appLogger.forContext(CatService.name);
  }

  async create(createCatDto: CreateCatDto): Promise<CatResponseDto> {
    const cat = this.catRepository.create(createCatDto);
    const savedCat = await this.catRepository.save(cat);
    return CatResponseDto.fromEntity(savedCat);
  }

  async findAll(
    query: FindAllCatsDto,
  ): Promise<PaginationDataResponse<CatResponseDto>> {
    let qb = this.catRepository.createQueryBuilder('cat');

    if (query.search) {
      qb.where('cat.name ILIKE :search OR cat.breed ILIKE :search', {
        search: `%${query.search}%`,
      });
    }

    if (query.sortOrder && query.sortBy) {
      qb = this.catRepository._orderBy(
        'cat',
        query.sortBy,
        query.sortOrder,
        qb,
      );
    }

    const pagination = await this.catRepository.parsePaginate(qb, {
      page: query.page,
      limit: query.perPage,
    });

    pagination.items = CatResponseDto.fromEntities(pagination.items);

    return pagination;
  }

  async findOne(id: string): Promise<CatResponseDto> {
    const cat = await this.catRepository.findOneBy({ id });
    if (!cat) {
      throw new NotFoundException(CAT_NOT_FOUND(id));
    }
    return CatResponseDto.fromEntity(cat);
  }

  async update(
    id: string,
    updateCatDto: UpdateCatDto,
  ): Promise<CatResponseDto> {
    const cat = await this.catRepository.findOneBy({ id });
    if (!cat) {
      throw new NotFoundException(CAT_NOT_FOUND(id));
    }
    Object.assign(cat, updateCatDto);
    const updatedCat = await this.catRepository.save(cat);
    return CatResponseDto.fromEntity(updatedCat);
  }

  async remove(id: string): Promise<void> {
    const cat = await this.catRepository.findOneBy({ id });
    if (!cat) {
      throw new NotFoundException(CAT_NOT_FOUND(id));
    }
    await this.catRepository.remove(cat);
  }
}
