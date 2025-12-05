import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

export enum NotificationType {
  SYSTEM = 'system',      // 系统通知
  MESSAGE = 'message',    // 消息
  TODO = 'todo',          // 待办
  ALERT = 'alert',        // 告警
}

export enum NotificationPriority {
  LOW = 'low',
  NORMAL = 'normal',
  HIGH = 'high',
  URGENT = 'urgent',
}

@Entity('sys_notifications')
export class Notification {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 200, comment: '标题' })
  title: string;

  @Column({ type: 'text', comment: '内容' })
  content: string;

  @Column({
    type: 'varchar',
    length: 20,
    default: NotificationType.SYSTEM,
    comment: '类型',
  })
  type: NotificationType;

  @Column({
    type: 'varchar',
    length: 20,
    default: NotificationPriority.NORMAL,
    comment: '优先级',
  })
  priority: NotificationPriority;

  @Column({ nullable: true, comment: '接收用户ID，为空表示全员通知' })
  receiverId: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'receiverId' })
  receiver: User;

  @Column({ nullable: true, comment: '发送者用户ID' })
  senderId: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'senderId' })
  sender: User;

  @Column({ default: false, comment: '是否已读' })
  isRead: boolean;

  @Column({ type: 'datetime', nullable: true, comment: '阅读时间' })
  readAt: Date;

  @Column({ length: 500, nullable: true, comment: '跳转链接' })
  link: string;

  @Column({ type: 'json', nullable: true, comment: '额外数据' })
  extra: Record<string, any>;

  @CreateDateColumn({ comment: '创建时间' })
  createdAt: Date;

  @Column({ type: 'datetime', nullable: true, comment: '过期时间' })
  expiredAt: Date | null;
}
