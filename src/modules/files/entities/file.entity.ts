import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('sys_files')
export class FileEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 255, comment: '原始文件名' })
  originalName: string;

  @Column({ length: 255, comment: '存储文件名' })
  storageName: string;

  @Column({ length: 500, comment: '文件路径' })
  path: string;

  @Column({ length: 500, nullable: true, comment: '访问URL' })
  url: string;

  @Column({ length: 100, comment: 'MIME类型' })
  mimeType: string;

  @Column({ length: 20, comment: '文件扩展名' })
  extension: string;

  @Column({ type: 'bigint', comment: '文件大小(字节)' })
  size: number;

  @Column({ length: 50, default: 'local', comment: '存储类型: local, oss, cos, qiniu' })
  storageType: string;

  @Column({ length: 50, nullable: true, comment: '业务类型' })
  businessType: string;

  @Column({ length: 100, nullable: true, comment: '业务ID' })
  businessId: string;

  @Column({ nullable: true, comment: '上传用户ID' })
  uploaderId: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'uploaderId' })
  uploader: User;

  @CreateDateColumn({ comment: '上传时间' })
  createdAt: Date;

  @Column({ default: false, comment: '是否公开访问' })
  isPublic: boolean;

  @Column({ type: 'text', nullable: true, comment: '备注' })
  remark: string;
}
