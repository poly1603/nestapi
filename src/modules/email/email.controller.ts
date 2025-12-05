import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { EmailService } from './email.service';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('邮件服务')
@Controller('email')
export class EmailController {
  constructor(private readonly emailService: EmailService) { }

  @ApiBearerAuth()
  @Roles('admin')
  @Post('send')
  @ApiOperation({ summary: '发送邮件' })
  async sendEmail(
    @Body() body: { to: string | string[]; subject: string; text?: string; html?: string },
  ) {
    const result = await this.emailService.sendEmail(body);
    return {
      code: result.success ? 200 : 400,
      message: result.message,
      data: result.messageId ? { messageId: result.messageId } : null,
    };
  }

  @ApiBearerAuth()
  @Roles('admin')
  @Post('send-notification')
  @ApiOperation({ summary: '发送通知邮件' })
  async sendNotification(
    @Body() body: { email: string; title: string; content: string },
  ) {
    const result = await this.emailService.sendNotificationEmail(body.email, body.title, body.content);
    return {
      code: result.success ? 200 : 400,
      message: result.message,
    };
  }

  @ApiBearerAuth()
  @Roles('admin')
  @Post('send-batch')
  @ApiOperation({ summary: '批量发送邮件' })
  async sendBatchEmail(
    @Body() body: { to: string[]; subject: string; text?: string; html?: string },
  ) {
    const result = await this.emailService.sendBatchEmail(body);
    return {
      code: 200,
      message: `成功${result.success}封，失败${result.failed}封`,
      data: result,
    };
  }

  @ApiBearerAuth()
  @Roles('admin')
  @Get('records')
  @ApiOperation({ summary: '获取发送记录' })
  getRecords(
    @Query('to') to?: string,
    @Query('status') status?: string,
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
  ) {
    const result = this.emailService.getRecords({ to, status, page, pageSize });
    return {
      code: 200,
      message: '获取成功',
      data: result,
    };
  }

  @ApiBearerAuth()
  @Roles('admin')
  @Get('statistics')
  @ApiOperation({ summary: '获取发送统计' })
  getStatistics() {
    const result = this.emailService.getStatistics();
    return {
      code: 200,
      message: '获取成功',
      data: result,
    };
  }

  @ApiBearerAuth()
  @Roles('admin')
  @Get('test-connection')
  @ApiOperation({ summary: '测试SMTP连接' })
  async testConnection() {
    const result = await this.emailService.testConnection();
    return {
      code: result.success ? 200 : 400,
      message: result.message,
    };
  }
}
