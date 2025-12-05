import { Controller, Get, Post, Query, Body, Param, Req, Res, Headers } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { Request, Response } from 'express';
import { PaymentService } from './payment.service';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('支付')
@Controller('payment')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) { }

  @ApiBearerAuth()
  @Post('create')
  @ApiOperation({ summary: '创建支付订单' })
  async createOrder(
    @Body() body: {
      channel: 'wechat' | 'alipay';
      payType: 'native' | 'jsapi' | 'h5' | 'app' | 'mini';
      amount: number;
      subject: string;
      body?: string;
      openId?: string;
    },
    @Req() req: Request,
  ) {
    const user = (req as any).user;
    if (!user) {
      return { code: 401, message: '请先登录' };
    }

    try {
      const result = await this.paymentService.createOrder({
        userId: user.id || user.sub,
        channel: body.channel,
        payType: body.payType,
        amount: body.amount,
        subject: body.subject,
        body: body.body,
        clientIp: req.ip,
        openId: body.openId,
      });

      return { code: 200, message: '创建成功', data: result };
    } catch (error) {
      return { code: 500, message: `创建失败: ${error.message}` };
    }
  }

  @Public()
  @Post('notify/wechat')
  @ApiOperation({ summary: '微信支付回调' })
  async wechatNotify(
    @Body() body: any,
    @Headers() headers: any,
    @Res() res: Response,
  ) {
    const result = await this.paymentService.handleWechatNotify(body, headers);

    if (result.success) {
      // 微信支付V3接口返回格式
      res.status(200).json({ code: 'SUCCESS', message: result.message });
    } else {
      res.status(500).json({ code: 'FAIL', message: result.message });
    }
  }

  @Public()
  @Post('notify/alipay')
  @ApiOperation({ summary: '支付宝回调' })
  async alipayNotify(
    @Body() body: any,
    @Res() res: Response,
  ) {
    const result = await this.paymentService.handleAlipayNotify(body);

    // 支付宝回调返回 success 表示成功
    res.send(result.success ? 'success' : 'fail');
  }

  @ApiBearerAuth()
  @Get('query/:orderNo')
  @ApiOperation({ summary: '查询订单状态' })
  async queryOrder(@Param('orderNo') orderNo: string) {
    const order = await this.paymentService.queryOrder(orderNo);
    if (!order) {
      return { code: 404, message: '订单不存在' };
    }
    return { code: 200, message: '查询成功', data: order };
  }

  @ApiBearerAuth()
  @Post('close/:orderNo')
  @ApiOperation({ summary: '关闭订单' })
  async closeOrder(@Param('orderNo') orderNo: string) {
    const success = await this.paymentService.closeOrder(orderNo);
    return { code: 200, message: success ? '关闭成功' : '关闭失败' };
  }

  @ApiBearerAuth()
  @Roles('admin')
  @Post('refund')
  @ApiOperation({ summary: '申请退款' })
  async refund(
    @Body() body: {
      orderNo: string;
      amount: number;
      reason: string;
    },
  ) {
    try {
      const refund = await this.paymentService.refund(body);
      return { code: 200, message: '退款申请成功', data: refund };
    } catch (error) {
      return { code: 500, message: `退款失败: ${error.message}` };
    }
  }

  @ApiBearerAuth()
  @Get('orders')
  @ApiOperation({ summary: '获取我的订单列表' })
  async getMyOrders(
    @Query('status') status?: string,
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
    @Req() req?: Request,
  ) {
    const user = (req as any).user;
    if (!user) {
      return { code: 401, message: '请先登录' };
    }

    const result = await this.paymentService.getUserOrders(user.id || user.sub, {
      status,
      page,
      pageSize,
    });
    return { code: 200, message: '获取成功', data: result };
  }

  @ApiBearerAuth()
  @Roles('admin')
  @Get('statistics')
  @ApiOperation({ summary: '获取支付统计' })
  async getStatistics(@Query('days') days?: number) {
    const result = await this.paymentService.getStatistics(days);
    return { code: 200, message: '获取成功', data: result };
  }

  @Public()
  @Get('channels')
  @ApiOperation({ summary: '获取支持的支付渠道' })
  async getChannels() {
    return {
      code: 200,
      message: '获取成功',
      data: [
        {
          id: 'wechat',
          name: '微信支付',
          icon: 'wechat-pay',
          color: '#07C160',
          payTypes: [
            { id: 'native', name: '扫码支付', desc: '生成二维码，用户扫码支付' },
            { id: 'jsapi', name: '公众号支付', desc: '微信内H5页面调起支付' },
            { id: 'h5', name: 'H5支付', desc: '手机浏览器调起微信支付' },
            { id: 'app', name: 'APP支付', desc: '手机APP内调起微信支付' },
            { id: 'mini', name: '小程序支付', desc: '微信小程序内支付' },
          ],
        },
        {
          id: 'alipay',
          name: '支付宝',
          icon: 'alipay',
          color: '#1677FF',
          payTypes: [
            { id: 'native', name: '扫码支付', desc: '生成二维码，用户扫码支付' },
            { id: 'jsapi', name: '手机网站支付', desc: '手机浏览器调起支付宝' },
            { id: 'h5', name: 'H5支付', desc: '手机浏览器调起支付宝支付' },
            { id: 'app', name: 'APP支付', desc: '手机APP内调起支付宝支付' },
          ],
        },
      ],
    };
  }
}
