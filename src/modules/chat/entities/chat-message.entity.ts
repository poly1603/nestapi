import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('chat_messages')
export class ChatMessage {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ comment: '会话ID/房间ID' })
  roomId: string;

  @Column({ nullable: true, comment: '发送者ID' })
  senderId: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'senderId' })
  sender: User;

  @Column({ nullable: true, comment: '接收者ID（私聊时）' })
  receiverId: string;

  @Column({ type: 'text', comment: '消息内容' })
  content: string;

  @Column({
    type: 'varchar',
    length: 20,
    default: 'text',
    comment: '消息类型: text/image/file/system'
  })
  type: string;

  @Column({ type: 'json', nullable: true, comment: '附加数据' })
  extra: Record<string, any>;

  @Column({ default: false, comment: '是否已读' })
  isRead: boolean;

  @Column({ nullable: true, comment: '已读时间' })
  readAt: Date;

  @CreateDateColumn({ comment: '发送时间' })
  createdAt: Date;
}
