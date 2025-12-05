import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  Tree,
  TreeChildren,
  TreeParent,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../users/entities/user.entity';

/**
 * 部门状态枚举
 */
export enum DepartmentStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
}

/**
 * 部门实体
 */
@Entity('sys_departments')
@Tree('closure-table')
export class Department {
  @ApiProperty({ description: '部门ID' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: '部门名称' })
  @Column({ length: 50 })
  name: string;

  @ApiProperty({ description: '部门编码' })
  @Column({ unique: true, length: 50 })
  code: string;

  @ApiProperty({ description: '部门描述' })
  @Column({ length: 255, nullable: true })
  description: string;

  @ApiProperty({ description: '负责人' })
  @Column({ length: 50, nullable: true })
  leader: string;

  @ApiProperty({ description: '联系电话' })
  @Column({ length: 20, nullable: true })
  phone: string;

  @ApiProperty({ description: '邮箱' })
  @Column({ length: 100, nullable: true })
  email: string;

  @ApiProperty({ description: '排序' })
  @Column({ type: 'int', default: 0 })
  sort: number;

  @ApiProperty({ description: '状态', enum: DepartmentStatus })
  @Column({
    type: 'varchar',
    length: 20,
    default: DepartmentStatus.ACTIVE,
  })
  status: DepartmentStatus;

  @ApiProperty({ description: '创建时间' })
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty({ description: '更新时间' })
  @UpdateDateColumn()
  updatedAt: Date;

  // 树形结构
  @TreeChildren()
  children: Department[];

  @TreeParent()
  parent: Department;

  @Column({ nullable: true })
  parentId: string;

  // 关联用户
  @OneToMany(() => User, user => user.department)
  users: User[];
}
