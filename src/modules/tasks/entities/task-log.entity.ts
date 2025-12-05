import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Task } from './task.entity';

export enum TaskLogStatus {
  SUCCESS = 'success',
  FAILED = 'failed',
}

@Entity('sys_task_logs')
export class TaskLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ comment: '任务ID' })
  taskId: string;

  @ManyToOne(() => Task)
  @JoinColumn({ name: 'taskId' })
  task: Task;

  @Column({
    type: 'varchar',
    length: 20,
    default: TaskLogStatus.SUCCESS,
    comment: '执行状态',
  })
  status: TaskLogStatus;

  @Column({ type: 'text', nullable: true, comment: '执行结果' })
  result: string;

  @Column({ type: 'text', nullable: true, comment: '错误信息' })
  error: string;

  @Column({ type: 'int', nullable: true, comment: '执行耗时(ms)' })
  duration: number;

  @CreateDateColumn({ comment: '执行时间' })
  executedAt: Date;
}
