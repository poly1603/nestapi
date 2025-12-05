import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index } from 'typeorm';

@Entity('api_logs')
@Index(['path', 'createdAt'])
@Index(['userId', 'createdAt'])
export class ApiLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 10, comment: '请求方法' })
  method: string;

  @Column({ length: 500, comment: '请求路径' })
  path: string;

  @Column({ length: 2000, nullable: true, comment: '查询参数' })
  query: string;

  @Column({ type: 'text', nullable: true, comment: '请求体' })
  body: string;

  @Column({ nullable: true, comment: '用户ID' })
  userId: string;

  @Column({ length: 100, nullable: true, comment: '用户名' })
  username: string;

  @Column({ length: 50, comment: 'IP地址' })
  ip: string;

  @Column({ length: 500, nullable: true, comment: 'User-Agent' })
  userAgent: string;

  @Column({ type: 'int', comment: '响应状态码' })
  statusCode: number;

  @Column({ type: 'int', comment: '响应时间(ms)' })
  responseTime: number;

  @Column({ type: 'text', nullable: true, comment: '错误信息' })
  error: string;

  @Column({ length: 100, nullable: true, comment: '操作模块' })
  module: string;

  @Column({ length: 200, nullable: true, comment: '操作描述' })
  action: string;

  @CreateDateColumn({ comment: '请求时间' })
  createdAt: Date;
}
