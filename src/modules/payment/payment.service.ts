import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { PaymentOrder } from './entities/payment-order.entity';
import { RefundOrder } from './entities/refund-order.entity';
import * as crypto from 'crypto';

// 创建订单参数
export interface CreateOrderParams {
  userId: string;
  channel: 'wechat' | 'alipay';
  payType: 'native' | 'jsapi' | 'h5' | 'app' | 'mini';
  amount: number;
  subject: string;
  body?: string;
  clientIp?: string;
  openId?: string; // 微信JSAPI支付需要
  extra?: Record<string, any>;
}

// 支付结果
export interface PaymentResult {
  orderNo: string;
  payData: any; // 支付凭证（二维码URL、调起支付参数等）
}

@Injectable()
export class PaymentService {
  private readonly logger = new Logger(PaymentService.name);

  constructor(
    @InjectRepository(PaymentOrder)
    private orderRepository: Repository<PaymentOrder>,
    @InjectRepository(RefundOrder)
    private refundRepository: Repository<RefundOrder>,
    private configService: ConfigService,
  ) { }

  /**
   * 创建支付订单
   */
  async createOrder(params: CreateOrderParams): Promise<PaymentResult> {
    const orderNo = this.generateOrderNo();
    const expireAt = new Date(Date.now() + 30 * 60 * 1000); // 30分钟过期

    // 创建订单记录
    const order = this.orderRepository.create({
      orderNo,
      userId: params.userId,
      channel: params.channel,
      payType: params.payType,
      amount: params.amount,
      subject: params.subject,
      body: params.body,
      clientIp: params.clientIp,
      expireAt,
      extra: params.extra ? JSON.stringify(params.extra) : undefined,
    });

    await this.orderRepository.save(order);

    // 调用支付渠道创建支付
    let payData: any;
    if (params.channel === 'wechat') {
      payData = await this.createWechatPay(order, params);
    } else if (params.channel === 'alipay') {
      payData = await this.createAlipay(order, params);
    }

    // 更新订单支付数据
    order.payData = JSON.stringify(payData);
    await this.orderRepository.save(order);

    return { orderNo, payData };
  }

  /**
   * 创建微信支付
   */
  private async createWechatPay(order: PaymentOrder, params: CreateOrderParams): Promise<any> {
    const mchId = this.configService.get('WECHAT_MCH_ID');
    const apiKey = this.configService.get('WECHAT_API_KEY');
    const appId = this.configService.get('WECHAT_APP_ID');
    const notifyUrl = this.configService.get('WECHAT_PAY_NOTIFY_URL');

    // 构建请求参数
    const requestParams: Record<string, any> = {
      appid: appId,
      mchid: mchId,
      description: order.subject,
      out_trade_no: order.orderNo,
      notify_url: notifyUrl,
      amount: {
        total: Math.round(order.amount * 100), // 转为分
        currency: 'CNY',
      },
    };

    // 根据支付类型添加不同参数
    switch (params.payType) {
      case 'native':
        // 扫码支付，返回二维码URL
        requestParams.trade_type = 'NATIVE';
        break;
      case 'jsapi':
        // 公众号/小程序支付
        requestParams.payer = { openid: params.openId };
        break;
      case 'h5':
        // H5支付
        requestParams.scene_info = {
          payer_client_ip: params.clientIp,
          h5_info: { type: 'Wap' },
        };
        break;
      case 'app':
        // APP支付
        break;
    }

    // 注意：实际使用需要集成微信支付SDK进行签名和请求
    this.logger.log(`微信支付请求参数: ${JSON.stringify(requestParams)}`);

    // 模拟返回（实际需要调用微信支付API）
    if (params.payType === 'native') {
      return { code_url: `weixin://wxpay/bizpayurl?pr=${order.orderNo}` };
    } else if (params.payType === 'jsapi') {
      return {
        appId,
        timeStamp: String(Math.floor(Date.now() / 1000)),
        nonceStr: this.generateNonceStr(),
        package: `prepay_id=wx${order.orderNo}`,
        signType: 'RSA',
        paySign: 'mock_sign',
      };
    }

    return { prepay_id: `wx${order.orderNo}` };
  }

  /**
   * 创建支付宝支付
   */
  private async createAlipay(order: PaymentOrder, params: CreateOrderParams): Promise<any> {
    const appId = this.configService.get('ALIPAY_APP_ID');
    const notifyUrl = this.configService.get('ALIPAY_NOTIFY_URL');
    const returnUrl = this.configService.get('ALIPAY_RETURN_URL');

    // 构建请求参数
    const bizContent: Record<string, any> = {
      out_trade_no: order.orderNo,
      total_amount: order.amount.toFixed(2),
      subject: order.subject,
      body: order.body,
      product_code: 'FAST_INSTANT_TRADE_PAY',
    };

    // 注意：实际使用需要集成alipay-sdk进行签名和请求
    this.logger.log(`支付宝支付请求参数: ${JSON.stringify(bizContent)}`);

    // 模拟返回（实际需要调用支付宝API）
    if (params.payType === 'native') {
      return { qr_code: `https://qr.alipay.com/${order.orderNo}` };
    } else if (params.payType === 'h5' || params.payType === 'jsapi') {
      return {
        form: `<form action="https://openapi.alipay.com/gateway.do" method="POST">...</form>`,
        url: `https://openapi.alipay.com/gateway.do?out_trade_no=${order.orderNo}`,
      };
    }

    return { trade_no: `alipay${order.orderNo}` };
  }

  /**
   * 处理微信支付回调
   */
  async handleWechatNotify(body: any, headers: any): Promise<{ success: boolean; message: string }> {
    try {
      // 验证签名（实际需要使用微信支付SDK验证）
      this.logger.log(`微信支付回调: ${JSON.stringify(body)}`);

      const orderNo = body.resource?.out_trade_no || body.out_trade_no;
      const tradeNo = body.resource?.transaction_id || body.transaction_id;
      const tradeState = body.resource?.trade_state || body.trade_state;

      if (!orderNo) {
        return { success: false, message: '订单号不存在' };
      }

      const order = await this.orderRepository.findOne({ where: { orderNo } });
      if (!order) {
        return { success: false, message: '订单不存在' };
      }

      if (order.status === 'paid') {
        return { success: true, message: '订单已处理' };
      }

      if (tradeState === 'SUCCESS') {
        order.status = 'paid';
        order.tradeNo = tradeNo;
        order.paidAt = new Date();
        order.notifyData = JSON.stringify(body);
        await this.orderRepository.save(order);
      }

      return { success: true, message: 'OK' };
    } catch (error) {
      this.logger.error(`微信支付回调处理失败: ${error.message}`);
      return { success: false, message: error.message };
    }
  }

  /**
   * 处理支付宝回调
   */
  async handleAlipayNotify(body: any): Promise<{ success: boolean; message: string }> {
    try {
      // 验证签名（实际需要使用支付宝SDK验证）
      this.logger.log(`支付宝回调: ${JSON.stringify(body)}`);

      const orderNo = body.out_trade_no;
      const tradeNo = body.trade_no;
      const tradeStatus = body.trade_status;

      if (!orderNo) {
        return { success: false, message: '订单号不存在' };
      }

      const order = await this.orderRepository.findOne({ where: { orderNo } });
      if (!order) {
        return { success: false, message: '订单不存在' };
      }

      if (order.status === 'paid') {
        return { success: true, message: '订单已处理' };
      }

      if (tradeStatus === 'TRADE_SUCCESS' || tradeStatus === 'TRADE_FINISHED') {
        order.status = 'paid';
        order.tradeNo = tradeNo;
        order.paidAt = new Date();
        order.notifyData = JSON.stringify(body);
        await this.orderRepository.save(order);
      }

      return { success: true, message: 'success' };
    } catch (error) {
      this.logger.error(`支付宝回调处理失败: ${error.message}`);
      return { success: false, message: error.message };
    }
  }

  /**
   * 查询订单状态
   */
  async queryOrder(orderNo: string): Promise<PaymentOrder | null> {
    return this.orderRepository.findOne({ where: { orderNo } });
  }

  /**
   * 关闭订单
   */
  async closeOrder(orderNo: string): Promise<boolean> {
    const order = await this.orderRepository.findOne({ where: { orderNo } });
    if (!order || order.status !== 'pending') {
      return false;
    }

    order.status = 'closed';
    await this.orderRepository.save(order);

    // 调用支付渠道关闭订单
    // ...

    return true;
  }

  /**
   * 申请退款
   */
  async refund(params: {
    orderNo: string;
    amount: number;
    reason: string;
  }): Promise<RefundOrder> {
    const order = await this.orderRepository.findOne({ where: { orderNo: params.orderNo } });
    if (!order) {
      throw new BadRequestException('订单不存在');
    }
    if (order.status !== 'paid') {
      throw new BadRequestException('订单状态不允许退款');
    }

    const refundNo = this.generateRefundNo();
    const refund = this.refundRepository.create({
      refundNo,
      orderNo: params.orderNo,
      userId: order.userId,
      channel: order.channel,
      amount: params.amount,
      reason: params.reason,
      status: 'processing',
    });

    await this.refundRepository.save(refund);

    // 调用支付渠道退款接口
    // ...

    return refund;
  }

  /**
   * 获取用户订单列表
   */
  async getUserOrders(userId: string, query: {
    status?: string;
    page?: number;
    pageSize?: number;
  }) {
    const qb = this.orderRepository.createQueryBuilder('order')
      .where('order.userId = :userId', { userId });

    if (query.status) {
      qb.andWhere('order.status = :status', { status: query.status });
    }

    qb.orderBy('order.createdAt', 'DESC');

    const page = query.page || 1;
    const pageSize = query.pageSize || 20;

    const [list, total] = await qb
      .skip((page - 1) * pageSize)
      .take(pageSize)
      .getManyAndCount();

    return { list, total, page, pageSize };
  }

  /**
   * 获取支付统计
   */
  async getStatistics(days: number = 7) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // 总订单数
    const totalOrders = await this.orderRepository.count();

    // 已支付订单数
    const paidOrders = await this.orderRepository.count({ where: { status: 'paid' } });

    // 总收入
    const totalAmount = await this.orderRepository
      .createQueryBuilder('order')
      .select('SUM(order.amount)', 'total')
      .where('order.status = :status', { status: 'paid' })
      .getRawOne();

    // 按天统计
    const dailyStats = await this.orderRepository
      .createQueryBuilder('order')
      .select("DATE(order.createdAt)", 'date')
      .addSelect('COUNT(*)', 'count')
      .addSelect('SUM(CASE WHEN order.status = \'paid\' THEN order.amount ELSE 0 END)', 'amount')
      .where('order.createdAt >= :start', { start: startDate })
      .groupBy('date')
      .orderBy('date', 'ASC')
      .getRawMany();

    // 按渠道统计
    const channelStats = await this.orderRepository
      .createQueryBuilder('order')
      .select('order.channel', 'channel')
      .addSelect('COUNT(*)', 'count')
      .addSelect('SUM(CASE WHEN order.status = \'paid\' THEN order.amount ELSE 0 END)', 'amount')
      .groupBy('order.channel')
      .getRawMany();

    return {
      totalOrders,
      paidOrders,
      totalAmount: totalAmount?.total || 0,
      conversionRate: totalOrders > 0 ? ((paidOrders / totalOrders) * 100).toFixed(2) + '%' : '0%',
      dailyStats,
      channelStats,
    };
  }

  // 生成订单号
  private generateOrderNo(): string {
    const date = new Date();
    const dateStr = date.toISOString().replace(/[-:T.Z]/g, '').substring(0, 14);
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `PAY${dateStr}${random}`;
  }

  // 生成退款单号
  private generateRefundNo(): string {
    const date = new Date();
    const dateStr = date.toISOString().replace(/[-:T.Z]/g, '').substring(0, 14);
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `REF${dateStr}${random}`;
  }

  // 生成随机字符串
  private generateNonceStr(length: number = 32): string {
    return crypto.randomBytes(length / 2).toString('hex');
  }
}
