import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToMany,
  JoinTable,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Exclude } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { Role } from '../../roles/entities/role.entity';
import { Department } from '../../departments/entities/department.entity';

/**
 * 用户状态枚举
 */
export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  LOCKED = 'locked',
}

/**
 * 用户实体
 */
@Entity('sys_users')
export class User {
  @ApiProperty({ description: '用户ID' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: '用户名' })
  @Column({ unique: true, length: 50 })
  username: string;

  @Exclude()
  @Column({ length: 255 })
  password: string;

  @ApiProperty({ description: '昵称' })
  @Column({ length: 50, nullable: true })
  nickname: string;

  @ApiProperty({ description: '邮箱' })
  @Column({ unique: true, length: 100, nullable: true })
  email: string;

  @ApiProperty({ description: '手机号' })
  @Column({ length: 20, nullable: true })
  phone: string;

  @ApiProperty({ description: '头像' })
  @Column({ length: 255, nullable: true })
  avatar: string;

  @ApiProperty({ description: '性别: 0-未知, 1-男, 2-女' })
  @Column({ type: 'int', default: 0 })
  gender: number;

  @ApiProperty({ description: '状态', enum: UserStatus })
  @Column({
    type: 'varchar',
    length: 20,
    default: UserStatus.ACTIVE,
  })
  status: UserStatus;

  @ApiProperty({ description: '备注' })
  @Column({ type: 'text', nullable: true })
  remark: string;

  @ApiProperty({ description: '最后登录时间' })
  @Column({ type: 'datetime', nullable: true })
  lastLoginAt: Date;

  @ApiProperty({ description: '最后登录IP' })
  @Column({ length: 50, nullable: true })
  lastLoginIp: string;

  @ApiProperty({ description: '创建时间' })
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty({ description: '更新时间' })
  @UpdateDateColumn()
  updatedAt: Date;

  @Exclude()
  @DeleteDateColumn()
  deletedAt: Date;

  // 关联角色
  @ManyToMany(() => Role, role => role.users)
  @JoinTable({
    name: 'sys_user_roles',
    joinColumn: { name: 'user_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'role_id', referencedColumnName: 'id' },
  })
  roles: Role[];

  // 关联部门
  @ManyToOne(() => Department, department => department.users)
  @JoinColumn({ name: 'department_id' })
  department: Department;

  @Column({ nullable: true })
  departmentId: string;
}
