import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SmsService } from './sms.service';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('短信服务')
@Controller('sms')
export class SmsController {
  constructor(private readonly smsService: SmsService) { }

  @Public()
  @Post('send-code')
  @ApiOperation({ summary: '发送验证码' })
  async sendCode(
    @Body() body: { phone: string; type?: 'login' | 'register' | 'reset' | 'bind' },
  ) {
    const result = await this.smsService.sendVerificationCode(body.phone, body.type);
    return {
      code: result.success ? 200 : 400,
      message: result.message,
      data: result.success ? { expireIn: result.expireIn } : null,
    };
  }

  @Public()
  @Post('verify-code')
  @ApiOperation({ summary: '验证验证码' })
  verifyCode(
    @Body() body: { phone: string; code: string; type?: 'login' | 'register' | 'reset' | 'bind' },
  ) {
    const result = this.smsService.verifyCode(body.phone, body.code, body.type);
    return {
      code: result.success ? 200 : 400,
      message: result.message,
      data: { success: result.success },
    };
  }

  @ApiBearerAuth()
  @Roles('admin')
  @Post('send')
  @ApiOperation({ summary: '发送自定义短信（管理员）' })
  async sendCustomSms(
    @Body() body: { phone: string; content: string },
  ) {
    const result = await this.smsService.sendCustomSms(body.phone, body.content);
    return {
      code: result.success ? 200 : 400,
      message: result.message,
    };
  }

  @ApiBearerAuth()
  @Roles('admin')
  @Post('send-batch')
  @ApiOperation({ summary: '批量发送短信（管理员）' })
  async sendBatchSms(
    @Body() body: { phones: string[]; content: string },
  ) {
    const result = await this.smsService.sendBatchSms(body.phones, body.content);
    return {
      code: 200,
      message: `成功${result.success}条，失败${result.failed}条`,
      data: result,
    };
  }

  @ApiBearerAuth()
  @Roles('admin')
  @Get('records')
  @ApiOperation({ summary: '获取发送记录（管理员）' })
  getRecords(
    @Query('phone') phone?: string,
    @Query('type') type?: string,
    @Query('status') status?: string,
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
  ) {
    const result = this.smsService.getRecords({ phone, type, status, page, pageSize });
    return {
      code: 200,
      message: '获取成功',
      data: result,
    };
  }

  @ApiBearerAuth()
  @Roles('admin')
  @Get('statistics')
  @ApiOperation({ summary: '获取发送统计（管理员）' })
  getStatistics() {
    const result = this.smsService.getStatistics();
    return {
      code: 200,
      message: '获取成功',
      data: result,
    };
  }
}
