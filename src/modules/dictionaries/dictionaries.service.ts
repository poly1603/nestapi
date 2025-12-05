import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Dictionary } from './entities/dictionary.entity';
import { DictionaryItem } from './entities/dictionary-item.entity';

@Injectable()
export class DictionariesService {
  constructor(
    @InjectRepository(Dictionary)
    private dictionaryRepository: Repository<Dictionary>,
    @InjectRepository(DictionaryItem)
    private dictionaryItemRepository: Repository<DictionaryItem>,
  ) { }

  // 字典操作
  async createDictionary(createDto: Partial<Dictionary>): Promise<Dictionary> {
    const dictionary = this.dictionaryRepository.create(createDto);
    return this.dictionaryRepository.save(dictionary);
  }

  async findAllDictionaries(): Promise<Dictionary[]> {
    return this.dictionaryRepository.find({
      relations: ['items'],
      order: { createdAt: 'DESC' },
    });
  }

  async findDictionaryById(id: string): Promise<Dictionary | null> {
    return this.dictionaryRepository.findOne({
      where: { id },
      relations: ['items'],
    });
  }

  async findDictionaryByCode(code: string): Promise<Dictionary | null> {
    return this.dictionaryRepository.findOne({
      where: { code },
      relations: ['items'],
    });
  }

  async updateDictionary(id: string, updateDto: Partial<Dictionary>): Promise<Dictionary> {
    const dictionary = await this.findDictionaryById(id);
    if (!dictionary) {
      throw new NotFoundException('字典不存在');
    }
    Object.assign(dictionary, updateDto);
    return this.dictionaryRepository.save(dictionary);
  }

  async removeDictionary(id: string): Promise<void> {
    const dictionary = await this.findDictionaryById(id);
    if (!dictionary) {
      throw new NotFoundException('字典不存在');
    }
    await this.dictionaryRepository.delete(id);
  }

  // 字典项操作
  async createItem(createDto: Partial<DictionaryItem>): Promise<DictionaryItem> {
    const item = this.dictionaryItemRepository.create(createDto);
    return this.dictionaryItemRepository.save(item);
  }

  async findItemsByDictionaryId(dictionaryId: string): Promise<DictionaryItem[]> {
    return this.dictionaryItemRepository.find({
      where: { dictionaryId },
      order: { sort: 'ASC' },
    });
  }

  async updateItem(id: string, updateDto: Partial<DictionaryItem>): Promise<DictionaryItem> {
    const item = await this.dictionaryItemRepository.findOne({ where: { id } });
    if (!item) {
      throw new NotFoundException('字典项不存在');
    }
    Object.assign(item, updateDto);
    return this.dictionaryItemRepository.save(item);
  }

  async removeItem(id: string): Promise<void> {
    const item = await this.dictionaryItemRepository.findOne({ where: { id } });
    if (!item) {
      throw new NotFoundException('字典项不存在');
    }
    await this.dictionaryItemRepository.delete(id);
  }
}
