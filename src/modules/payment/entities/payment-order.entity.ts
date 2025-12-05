import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

@Entity('payment_orders')
@Index(['orderNo'], { unique: true })
@Index(['userId', 'createdAt'])
export class PaymentOrder {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 64, comment: '订单号' })
  orderNo: string;

  @Column({ length: 64, nullable: true, comment: '第三方交易号' })
  tradeNo: string;

  @Column({ comment: '用户ID' })
  userId: string;

  @Column({ length: 20, comment: '支付渠道: wechat/alipay' })
  channel: string;

  @Column({ length: 20, comment: '支付方式: native/jsapi/h5/app/mini' })
  payType: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, comment: '订单金额(元)' })
  amount: number;

  @Column({ length: 200, comment: '商品标题' })
  subject: string;

  @Column({ length: 500, nullable: true, comment: '商品描述' })
  body: string;

  @Column({ length: 20, default: 'pending', comment: '订单状态: pending/paid/refunded/closed' })
  status: string;

  @Column({ type: 'datetime', nullable: true, comment: '支付时间' })
  paidAt: Date;

  @Column({ type: 'datetime', nullable: true, comment: '过期时间' })
  expireAt: Date;

  @Column({ length: 100, nullable: true, comment: '客户端IP' })
  clientIp: string;

  @Column({ type: 'text', nullable: true, comment: '支付凭证/二维码' })
  payData: string;

  @Column({ type: 'text', nullable: true, comment: '回调原始数据' })
  notifyData: string;

  @Column({ type: 'text', nullable: true, comment: '扩展数据JSON' })
  extra: string;

  @CreateDateColumn({ comment: '创建时间' })
  createdAt: Date;

  @UpdateDateColumn({ comment: '更新时间' })
  updatedAt: Date;
}
