import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, TreeRepository } from 'typeorm';
import { Menu } from './entities/menu.entity';

@Injectable()
export class MenusService {
  constructor(
    @InjectRepository(Menu)
    private menuRepository: TreeRepository<Menu>,
  ) { }

  async create(createMenuDto: Partial<Menu>): Promise<Menu> {
    const menu = this.menuRepository.create(createMenuDto);
    if (createMenuDto.parentId) {
      const parent = await this.menuRepository.findOne({
        where: { id: createMenuDto.parentId },
      });
      if (parent) {
        menu.parent = parent;
      }
    }
    return this.menuRepository.save(menu);
  }

  async findAll(): Promise<Menu[]> {
    return this.menuRepository.find({
      order: { sort: 'ASC' },
    });
  }

  async findTree(): Promise<Menu[]> {
    return this.menuRepository.findTrees();
  }

  async findById(id: string): Promise<Menu | null> {
    return this.menuRepository.findOne({
      where: { id },
      relations: ['parent', 'children'],
    });
  }

  async update(id: string, updateMenuDto: Partial<Menu>): Promise<Menu> {
    const menu = await this.findById(id);
    if (!menu) {
      throw new NotFoundException('菜单不存在');
    }
    Object.assign(menu, updateMenuDto);
    return this.menuRepository.save(menu);
  }

  async remove(id: string): Promise<void> {
    const menu = await this.findById(id);
    if (!menu) {
      throw new NotFoundException('菜单不存在');
    }
    await this.menuRepository.delete(id);
  }

  async getMenusByRoleIds(roleIds: string[]): Promise<Menu[]> {
    if (roleIds.length === 0) return [];

    const menus = await this.menuRepository
      .createQueryBuilder('menu')
      .leftJoin('menu.roles', 'role')
      .where('role.id IN (:...roleIds)', { roleIds })
      .andWhere('menu.enabled = :enabled', { enabled: true })
      .orderBy('menu.sort', 'ASC')
      .getMany();

    return menus;
  }
}
