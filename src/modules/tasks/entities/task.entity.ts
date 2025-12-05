import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum TaskStatus {
  ENABLED = 'enabled',
  DISABLED = 'disabled',
  RUNNING = 'running',
}

@Entity('sys_tasks')
export class Task {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 100, comment: '任务名称' })
  name: string;

  @Column({ length: 100, comment: '任务标识' })
  key: string;

  @Column({ length: 200, nullable: true, comment: '任务描述' })
  description: string;

  @Column({ length: 50, comment: 'Cron表达式' })
  cron: string;

  @Column({ length: 200, comment: '执行的服务方法，格式: ServiceName.methodName' })
  serviceMethod: string;

  @Column({ type: 'text', nullable: true, comment: '任务参数(JSON)' })
  params: string;

  @Column({
    type: 'varchar',
    length: 20,
    default: TaskStatus.DISABLED,
    comment: '状态',
  })
  status: TaskStatus;

  @Column({ type: 'datetime', nullable: true, comment: '上次执行时间' })
  lastRunTime: Date;

  @Column({ type: 'datetime', nullable: true, comment: '下次执行时间' })
  nextRunTime: Date;

  @Column({ default: 0, comment: '执行次数' })
  runCount: number;

  @Column({ length: 500, nullable: true, comment: '上次执行结果' })
  lastResult: string;

  @CreateDateColumn({ comment: '创建时间' })
  createdAt: Date;

  @UpdateDateColumn({ comment: '更新时间' })
  updatedAt: Date;
}
