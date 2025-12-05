import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('chat_rooms')
export class ChatRoom {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 100, comment: '房间名称' })
  name: string;

  @Column({
    type: 'varchar',
    length: 20,
    default: 'private',
    comment: '房间类型: private/group/public'
  })
  type: string;

  @Column({ type: 'json', nullable: true, comment: '成员ID列表' })
  members: string[];

  @Column({ nullable: true, comment: '创建者ID' })
  creatorId: string;

  @Column({ length: 500, nullable: true, comment: '房间描述' })
  description: string;

  @Column({ length: 500, nullable: true, comment: '房间头像' })
  avatar: string;

  @Column({ default: true, comment: '是否启用' })
  isActive: boolean;

  @Column({ nullable: true, comment: '最后消息时间' })
  lastMessageAt: Date;

  @Column({ nullable: true, comment: '最后消息内容' })
  lastMessage: string;

  @CreateDateColumn({ comment: '创建时间' })
  createdAt: Date;

  @UpdateDateColumn({ comment: '更新时间' })
  updatedAt: Date;
}
