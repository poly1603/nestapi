import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

@Entity('refund_orders')
@Index(['refundNo'], { unique: true })
export class RefundOrder {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 64, comment: '退款单号' })
  refundNo: string;

  @Column({ length: 64, comment: '原订单号' })
  orderNo: string;

  @Column({ length: 64, nullable: true, comment: '第三方退款单号' })
  tradeRefundNo: string;

  @Column({ comment: '用户ID' })
  userId: string;

  @Column({ length: 20, comment: '支付渠道: wechat/alipay' })
  channel: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, comment: '退款金额(元)' })
  amount: number;

  @Column({ length: 200, comment: '退款原因' })
  reason: string;

  @Column({ length: 20, default: 'pending', comment: '退款状态: pending/processing/success/failed' })
  status: string;

  @Column({ type: 'datetime', nullable: true, comment: '退款成功时间' })
  refundedAt: Date;

  @Column({ type: 'text', nullable: true, comment: '回调原始数据' })
  notifyData: string;

  @CreateDateColumn({ comment: '创建时间' })
  createdAt: Date;

  @UpdateDateColumn({ comment: '更新时间' })
  updatedAt: Date;
}
