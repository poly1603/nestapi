import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

/**
 * 操作日志实体
 */
@Entity('sys_operation_logs')
export class OperationLog {
  @ApiProperty({ description: '日志ID' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: '操作模块' })
  @Column({ length: 50 })
  @Index()
  module: string;

  @ApiProperty({ description: '操作类型' })
  @Column({ length: 50 })
  @Index()
  action: string;

  @ApiProperty({ description: '操作描述' })
  @Column({ length: 255, nullable: true })
  description: string;

  @ApiProperty({ description: '请求方法' })
  @Column({ length: 10 })
  method: string;

  @ApiProperty({ description: '请求路径' })
  @Column({ length: 255 })
  path: string;

  @ApiProperty({ description: '请求参数' })
  @Column({ type: 'text', nullable: true })
  params: string;

  @ApiProperty({ description: '请求体' })
  @Column({ type: 'text', nullable: true })
  body: string;

  @ApiProperty({ description: '响应结果' })
  @Column({ type: 'text', nullable: true })
  result: string;

  @ApiProperty({ description: '操作状态' })
  @Column({ length: 20, default: 'success' })
  status: string;

  @ApiProperty({ description: '错误信息' })
  @Column({ type: 'text', nullable: true })
  errorMessage: string;

  @ApiProperty({ description: '操作耗时(ms)' })
  @Column({ type: 'int', default: 0 })
  duration: number;

  @ApiProperty({ description: '操作用户ID' })
  @Column({ nullable: true })
  @Index()
  userId: string;

  @ApiProperty({ description: '操作用户名' })
  @Column({ length: 50, nullable: true })
  username: string;

  @ApiProperty({ description: '操作IP' })
  @Column({ length: 50, nullable: true })
  ip: string;

  @ApiProperty({ description: '用户代理' })
  @Column({ length: 500, nullable: true })
  userAgent: string;

  @ApiProperty({ description: '创建时间' })
  @CreateDateColumn()
  @Index()
  createdAt: Date;
}
