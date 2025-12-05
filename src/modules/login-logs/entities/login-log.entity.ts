import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

export enum LoginStatus {
  SUCCESS = 'success',
  FAILED = 'failed',
}

@Entity('sys_login_logs')
export class LoginLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 100, comment: '用户名' })
  username: string;

  @Column({ nullable: true, comment: '用户ID' })
  userId: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({
    type: 'varchar',
    length: 20,
    default: LoginStatus.SUCCESS,
    comment: '登录状态',
  })
  status: LoginStatus;

  @Column({ length: 50, nullable: true, comment: 'IP地址' })
  ip: string;

  @Column({ length: 100, nullable: true, comment: '地理位置' })
  location: string;

  @Column({ length: 500, nullable: true, comment: 'User-Agent' })
  userAgent: string;

  @Column({ length: 100, nullable: true, comment: '浏览器' })
  browser: string;

  @Column({ length: 100, nullable: true, comment: '操作系统' })
  os: string;

  @Column({ length: 500, nullable: true, comment: '失败原因' })
  failReason: string;

  @CreateDateColumn({ comment: '登录时间' })
  loginTime: Date;

  @Column({ type: 'datetime', nullable: true, comment: '登出时间' })
  logoutTime: Date;
}
