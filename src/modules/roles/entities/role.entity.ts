import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToMany,
  JoinTable,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../users/entities/user.entity';
import { Permission } from '../../permissions/entities/permission.entity';
import { Menu } from '../../menus/entities/menu.entity';

/**
 * 角色状态枚举
 */
export enum RoleStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
}

/**
 * 角色实体
 */
@Entity('sys_roles')
export class Role {
  @ApiProperty({ description: '角色ID' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: '角色名称' })
  @Column({ length: 50 })
  name: string;

  @ApiProperty({ description: '角色标识' })
  @Column({ unique: true, length: 50 })
  code: string;

  @ApiProperty({ description: '角色描述' })
  @Column({ length: 255, nullable: true })
  description: string;

  @ApiProperty({ description: '排序' })
  @Column({ type: 'int', default: 0 })
  sort: number;

  @ApiProperty({ description: '状态', enum: RoleStatus })
  @Column({
    type: 'varchar',
    length: 20,
    default: RoleStatus.ACTIVE,
  })
  status: RoleStatus;

  @ApiProperty({ description: '创建时间' })
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty({ description: '更新时间' })
  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn()
  deletedAt: Date;

  // 关联用户
  @ManyToMany(() => User, user => user.roles)
  users: User[];

  // 关联权限
  @ManyToMany(() => Permission, permission => permission.roles)
  @JoinTable({
    name: 'sys_role_permissions',
    joinColumn: { name: 'role_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'permission_id', referencedColumnName: 'id' },
  })
  permissions: Permission[];

  // 关联菜单
  @ManyToMany(() => Menu, menu => menu.roles)
  @JoinTable({
    name: 'sys_role_menus',
    joinColumn: { name: 'role_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'menu_id', referencedColumnName: 'id' },
  })
  menus: Menu[];
}
