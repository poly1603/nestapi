import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToMany,
  Tree,
  TreeChildren,
  TreeParent,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Role } from '../../roles/entities/role.entity';

/**
 * 菜单类型枚举
 */
export enum MenuType {
  DIRECTORY = 'directory',
  MENU = 'menu',
  BUTTON = 'button',
}

/**
 * 菜单实体
 */
@Entity('sys_menus')
@Tree('closure-table')
export class Menu {
  @ApiProperty({ description: '菜单ID' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: '菜单名称' })
  @Column({ length: 50 })
  name: string;

  @ApiProperty({ description: '菜单标识' })
  @Column({ length: 50, nullable: true })
  code: string;

  @ApiProperty({ description: '菜单类型', enum: MenuType })
  @Column({
    type: 'varchar',
    length: 20,
    default: MenuType.MENU,
  })
  type: MenuType;

  @ApiProperty({ description: '路由路径' })
  @Column({ length: 255, nullable: true })
  path: string;

  @ApiProperty({ description: '组件路径' })
  @Column({ length: 255, nullable: true })
  component: string;

  @ApiProperty({ description: '权限标识' })
  @Column({ length: 100, nullable: true })
  permission: string;

  @ApiProperty({ description: '图标' })
  @Column({ length: 50, nullable: true })
  icon: string;

  @ApiProperty({ description: '排序' })
  @Column({ type: 'int', default: 0 })
  sort: number;

  @ApiProperty({ description: '是否隐藏' })
  @Column({ type: 'boolean', default: false })
  hidden: boolean;

  @ApiProperty({ description: '是否缓存' })
  @Column({ type: 'boolean', default: true })
  keepAlive: boolean;

  @ApiProperty({ description: '是否外链' })
  @Column({ type: 'boolean', default: false })
  isExternal: boolean;

  @ApiProperty({ description: '外链地址' })
  @Column({ length: 255, nullable: true })
  externalLink: string;

  @ApiProperty({ description: '是否启用' })
  @Column({ type: 'boolean', default: true })
  enabled: boolean;

  @ApiProperty({ description: '创建时间' })
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty({ description: '更新时间' })
  @UpdateDateColumn()
  updatedAt: Date;

  // 树形结构
  @TreeChildren()
  children: Menu[];

  @TreeParent()
  parent: Menu;

  @Column({ nullable: true })
  parentId: string;

  // 关联角色
  @ManyToMany(() => Role, role => role.menus)
  roles: Role[];
}
