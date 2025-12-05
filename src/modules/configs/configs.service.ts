import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Config, ConfigType } from './entities/config.entity';
import { CreateConfigDto, UpdateConfigDto, QueryConfigDto, BatchUpdateConfigDto } from './dto/config.dto';

@Injectable()
export class ConfigsService {
  // 配置缓存
  private cache: Map<string, any> = new Map();

  constructor(
    @InjectRepository(Config)
    private readonly configRepository: Repository<Config>,
  ) {
    this.loadCache();
  }

  private async loadCache() {
    const configs = await this.configRepository.find({
      where: { isEnabled: true },
    });
    for (const config of configs) {
      this.cache.set(config.key, this.parseValue(config.value, config.type));
    }
  }

  private parseValue(value: string, type: ConfigType): any {
    switch (type) {
      case ConfigType.NUMBER:
        return Number(value);
      case ConfigType.BOOLEAN:
        return value === 'true' || value === '1';
      case ConfigType.JSON:
        try {
          return JSON.parse(value);
        } catch {
          return value;
        }
      default:
        return value;
    }
  }

  async create(createDto: CreateConfigDto): Promise<Config> {
    const existing = await this.configRepository.findOne({
      where: { key: createDto.key },
    });
    if (existing) {
      throw new ConflictException('配置键已存在');
    }

    const config = this.configRepository.create(createDto);
    const saved = await this.configRepository.save(config);

    // 更新缓存
    if (saved.isEnabled) {
      this.cache.set(saved.key, this.parseValue(saved.value, saved.type));
    }

    return saved;
  }

  async findAll(query: QueryConfigDto) {
    const { group, keyword, isEnabled } = query;
    const where: any = {};

    if (group) {
      where.group = group;
    }
    if (keyword) {
      where.key = Like(`%${keyword}%`);
    }
    if (isEnabled !== undefined) {
      where.isEnabled = isEnabled;
    }

    return this.configRepository.find({
      where,
      order: { group: 'ASC', sort: 'ASC' },
    });
  }

  async findByKey(key: string): Promise<Config> {
    const config = await this.configRepository.findOne({ where: { key } });
    if (!config) {
      throw new NotFoundException('配置不存在');
    }
    return config;
  }

  async getValue<T = any>(key: string, defaultValue?: T): Promise<T> {
    // 先从缓存获取
    if (this.cache.has(key)) {
      return this.cache.get(key);
    }

    const config = await this.configRepository.findOne({
      where: { key, isEnabled: true },
    });

    if (!config) {
      return defaultValue as T;
    }

    const value = this.parseValue(config.value, config.type);
    this.cache.set(key, value);
    return value;
  }

  async getByGroup(group: string): Promise<Record<string, any>> {
    const configs = await this.configRepository.find({
      where: { group, isEnabled: true },
    });

    const result: Record<string, any> = {};
    for (const config of configs) {
      result[config.key] = this.parseValue(config.value, config.type);
    }
    return result;
  }

  async getGroups(): Promise<string[]> {
    const result = await this.configRepository
      .createQueryBuilder('config')
      .select('DISTINCT config.group', 'group')
      .where('config.group IS NOT NULL')
      .getRawMany();
    return result.map(r => r.group);
  }

  async update(key: string, updateDto: UpdateConfigDto): Promise<Config> {
    const config = await this.findByKey(key);

    if (config.isBuiltIn && updateDto.isEnabled === false) {
      throw new BadRequestException('内置配置不能禁用');
    }

    Object.assign(config, updateDto);
    const saved = await this.configRepository.save(config);

    // 更新缓存
    if (saved.isEnabled) {
      this.cache.set(saved.key, this.parseValue(saved.value, saved.type));
    } else {
      this.cache.delete(saved.key);
    }

    return saved;
  }

  async batchUpdate(batchDto: BatchUpdateConfigDto): Promise<void> {
    for (const item of batchDto.configs) {
      const config = await this.configRepository.findOne({
        where: { key: item.key },
      });
      if (config) {
        config.value = item.value;
        await this.configRepository.save(config);

        if (config.isEnabled) {
          this.cache.set(config.key, this.parseValue(config.value, config.type));
        }
      }
    }
  }

  async remove(key: string): Promise<void> {
    const config = await this.findByKey(key);

    if (config.isBuiltIn) {
      throw new BadRequestException('内置配置不能删除');
    }

    await this.configRepository.remove(config);
    this.cache.delete(key);
  }

  async refreshCache(): Promise<void> {
    this.cache.clear();
    await this.loadCache();
  }
}
