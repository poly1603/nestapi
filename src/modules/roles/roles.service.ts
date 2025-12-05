import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from './entities/role.entity';

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(Role)
    private roleRepository: Repository<Role>,
  ) { }

  async create(createRoleDto: Partial<Role>): Promise<Role> {
    const role = this.roleRepository.create(createRoleDto);
    return this.roleRepository.save(role);
  }

  async findAll(): Promise<Role[]> {
    return this.roleRepository.find({
      relations: ['permissions', 'menus'],
      order: { sort: 'ASC' },
    });
  }

  async findById(id: string): Promise<Role | null> {
    return this.roleRepository.findOne({
      where: { id },
      relations: ['permissions', 'menus'],
    });
  }

  async findByCode(code: string): Promise<Role | null> {
    return this.roleRepository.findOne({
      where: { code },
      relations: ['permissions', 'menus'],
    });
  }

  async update(id: string, updateRoleDto: Partial<Role>): Promise<Role> {
    const role = await this.findById(id);
    if (!role) {
      throw new NotFoundException('角色不存在');
    }
    Object.assign(role, updateRoleDto);
    return this.roleRepository.save(role);
  }

  async remove(id: string): Promise<void> {
    const role = await this.findById(id);
    if (!role) {
      throw new NotFoundException('角色不存在');
    }
    await this.roleRepository.softDelete(id);
  }

  async assignPermissions(id: string, permissionIds: string[]): Promise<Role> {
    const role = await this.roleRepository.findOne({
      where: { id },
      relations: ['permissions'],
    });
    if (!role) {
      throw new NotFoundException('角色不存在');
    }
    role.permissions = permissionIds.map(permissionId => ({ id: permissionId })) as any;
    return this.roleRepository.save(role);
  }

  async assignMenus(id: string, menuIds: string[]): Promise<Role> {
    const role = await this.roleRepository.findOne({
      where: { id },
      relations: ['menus'],
    });
    if (!role) {
      throw new NotFoundException('角色不存在');
    }
    role.menus = menuIds.map(menuId => ({ id: menuId })) as any;
    return this.roleRepository.save(role);
  }
}
