import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToMany,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Role } from '../../roles/entities/role.entity';

/**
 * 权限类型枚举
 */
export enum PermissionType {
  MENU = 'menu',
  BUTTON = 'button',
  API = 'api',
}

/**
 * 权限实体
 */
@Entity('sys_permissions')
export class Permission {
  @ApiProperty({ description: '权限ID' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: '权限名称' })
  @Column({ length: 50 })
  name: string;

  @ApiProperty({ description: '权限标识' })
  @Column({ unique: true, length: 100 })
  code: string;

  @ApiProperty({ description: '权限类型', enum: PermissionType })
  @Column({
    type: 'varchar',
    length: 20,
    default: PermissionType.API,
  })
  type: PermissionType;

  @ApiProperty({ description: '权限描述' })
  @Column({ length: 255, nullable: true })
  description: string;

  @ApiProperty({ description: '关联的API路径' })
  @Column({ length: 255, nullable: true })
  apiPath: string;

  @ApiProperty({ description: 'HTTP方法' })
  @Column({ length: 20, nullable: true })
  method: string;

  @ApiProperty({ description: '创建时间' })
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty({ description: '更新时间' })
  @UpdateDateColumn()
  updatedAt: Date;

  // 关联角色
  @ManyToMany(() => Role, role => role.permissions)
  roles: Role[];
}
