import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

@Entity('oauth_users')
@Index(['provider', 'openId'], { unique: true })
export class OAuthUser {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ comment: '关联的用户ID' })
  userId: string;

  @Column({ length: 20, comment: '登录平台: wechat/qq/weibo/wework/alipay/github/google' })
  provider: string;

  @Column({ length: 100, comment: '第三方唯一标识' })
  openId: string;

  @Column({ length: 100, nullable: true, comment: '微信UnionID' })
  unionId: string;

  @Column({ length: 100, nullable: true, comment: '第三方昵称' })
  nickname: string;

  @Column({ length: 500, nullable: true, comment: '第三方头像' })
  avatar: string;

  @Column({ length: 50, nullable: true, comment: '性别' })
  gender: string;

  @Column({ length: 100, nullable: true, comment: '邮箱' })
  email: string;

  @Column({ length: 20, nullable: true, comment: '手机号' })
  phone: string;

  @Column({ type: 'text', nullable: true, comment: 'Access Token' })
  accessToken: string;

  @Column({ type: 'text', nullable: true, comment: 'Refresh Token' })
  refreshToken: string;

  @Column({ type: 'datetime', nullable: true, comment: 'Token过期时间' })
  tokenExpireAt: Date;

  @Column({ type: 'text', nullable: true, comment: '原始用户信息JSON' })
  rawData: string;

  @CreateDateColumn({ comment: '绑定时间' })
  createdAt: Date;

  @UpdateDateColumn({ comment: '更新时间' })
  updatedAt: Date;
}
