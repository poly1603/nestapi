import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { TreeRepository } from 'typeorm';
import { Department } from './entities/department.entity';

@Injectable()
export class DepartmentsService {
  constructor(
    @InjectRepository(Department)
    private departmentRepository: TreeRepository<Department>,
  ) { }

  async create(createDepartmentDto: Partial<Department>): Promise<Department> {
    const department = this.departmentRepository.create(createDepartmentDto);
    if (createDepartmentDto.parentId) {
      const parent = await this.departmentRepository.findOne({
        where: { id: createDepartmentDto.parentId },
      });
      if (parent) {
        department.parent = parent;
      }
    }
    return this.departmentRepository.save(department);
  }

  async findAll(): Promise<Department[]> {
    return this.departmentRepository.find({
      order: { sort: 'ASC' },
    });
  }

  async findTree(): Promise<Department[]> {
    return this.departmentRepository.findTrees();
  }

  async findById(id: string): Promise<Department | null> {
    return this.departmentRepository.findOne({
      where: { id },
      relations: ['parent', 'children', 'users'],
    });
  }

  async update(id: string, updateDepartmentDto: Partial<Department>): Promise<Department> {
    const department = await this.findById(id);
    if (!department) {
      throw new NotFoundException('部门不存在');
    }
    Object.assign(department, updateDepartmentDto);
    return this.departmentRepository.save(department);
  }

  async remove(id: string): Promise<void> {
    const department = await this.findById(id);
    if (!department) {
      throw new NotFoundException('部门不存在');
    }
    await this.departmentRepository.delete(id);
  }
}
