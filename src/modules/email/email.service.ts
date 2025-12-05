import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { v4 as uuidv4 } from 'uuid';

export interface EmailRecord {
  id: string;
  to: string | string[];
  subject: string;
  content: string;
  type: 'text' | 'html';
  status: 'pending' | 'sent' | 'failed';
  createdAt: Date;
  sentAt?: Date;
  error?: string;
}

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private transporter: nodemailer.Transporter;
  private records: EmailRecord[] = [];

  constructor(private configService: ConfigService) {
    this.initTransporter();
  }

  private initTransporter() {
    // 从配置中获取SMTP设置
    const host = this.configService.get('SMTP_HOST', 'smtp.example.com');
    const port = this.configService.get('SMTP_PORT', 587);
    const user = this.configService.get('SMTP_USER', '');
    const pass = this.configService.get('SMTP_PASS', '');

    this.transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: user ? { user, pass } : undefined,
    });
  }

  /**
   * 发送邮件
   */
  async sendEmail(options: {
    to: string | string[];
    subject: string;
    text?: string;
    html?: string;
  }): Promise<{ success: boolean; message: string; messageId?: string }> {
    const record: EmailRecord = {
      id: uuidv4(),
      to: options.to,
      subject: options.subject,
      content: options.html || options.text || '',
      type: options.html ? 'html' : 'text',
      status: 'pending',
      createdAt: new Date(),
    };

    try {
      const from = this.configService.get('SMTP_FROM', 'noreply@example.com');

      const info = await this.transporter.sendMail({
        from,
        to: Array.isArray(options.to) ? options.to.join(',') : options.to,
        subject: options.subject,
        text: options.text,
        html: options.html,
      });

      record.status = 'sent';
      record.sentAt = new Date();
      this.records.push(record);

      this.logger.log(`邮件发送成功: ${options.to} - ${info.messageId}`);
      return { success: true, message: '发送成功', messageId: info.messageId };
    } catch (error: any) {
      record.status = 'failed';
      record.error = error.message;
      this.records.push(record);

      this.logger.error(`邮件发送失败: ${error.message}`);
      return { success: false, message: error.message };
    }
  }

  /**
   * 发送验证码邮件
   */
  async sendVerificationEmail(email: string, code: string, type: string = '验证'): Promise<{ success: boolean; message: string }> {
    const html = `
      <div style="padding: 20px; background: #f5f5f5;">
        <div style="max-width: 600px; margin: 0 auto; background: #fff; padding: 30px; border-radius: 8px;">
          <h2 style="color: #333; margin-bottom: 20px;">邮箱${type}</h2>
          <p style="color: #666; font-size: 14px; line-height: 1.8;">您好，</p>
          <p style="color: #666; font-size: 14px; line-height: 1.8;">您的${type}验证码是：</p>
          <div style="background: #f0f0f0; padding: 15px 30px; margin: 20px 0; text-align: center;">
            <span style="font-size: 32px; font-weight: bold; color: #1890ff; letter-spacing: 5px;">${code}</span>
          </div>
          <p style="color: #999; font-size: 12px;">验证码有效期为5分钟，请勿泄露给他人。</p>
          <p style="color: #999; font-size: 12px;">如果这不是您的操作，请忽略此邮件。</p>
        </div>
      </div>
    `;

    return this.sendEmail({
      to: email,
      subject: `【系统通知】邮箱${type}验证码`,
      html,
    });
  }

  /**
   * 发送通知邮件
   */
  async sendNotificationEmail(email: string, title: string, content: string): Promise<{ success: boolean; message: string }> {
    const html = `
      <div style="padding: 20px; background: #f5f5f5;">
        <div style="max-width: 600px; margin: 0 auto; background: #fff; padding: 30px; border-radius: 8px;">
          <h2 style="color: #333; margin-bottom: 20px;">${title}</h2>
          <div style="color: #666; font-size: 14px; line-height: 1.8;">${content}</div>
          <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;" />
          <p style="color: #999; font-size: 12px;">此邮件由系统自动发送，请勿回复。</p>
        </div>
      </div>
    `;

    return this.sendEmail({
      to: email,
      subject: `【系统通知】${title}`,
      html,
    });
  }

  /**
   * 发送重置密码邮件
   */
  async sendResetPasswordEmail(email: string, resetLink: string): Promise<{ success: boolean; message: string }> {
    const html = `
      <div style="padding: 20px; background: #f5f5f5;">
        <div style="max-width: 600px; margin: 0 auto; background: #fff; padding: 30px; border-radius: 8px;">
          <h2 style="color: #333; margin-bottom: 20px;">重置密码</h2>
          <p style="color: #666; font-size: 14px; line-height: 1.8;">您好，</p>
          <p style="color: #666; font-size: 14px; line-height: 1.8;">我们收到了您的密码重置请求。请点击下方按钮重置密码：</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetLink}" style="display: inline-block; padding: 12px 30px; background: #1890ff; color: #fff; text-decoration: none; border-radius: 4px; font-size: 14px;">重置密码</a>
          </div>
          <p style="color: #999; font-size: 12px;">链接有效期为30分钟。</p>
          <p style="color: #999; font-size: 12px;">如果这不是您的操作，请忽略此邮件。</p>
        </div>
      </div>
    `;

    return this.sendEmail({
      to: email,
      subject: '【系统通知】密码重置',
      html,
    });
  }

  /**
   * 批量发送邮件
   */
  async sendBatchEmail(options: {
    to: string[];
    subject: string;
    text?: string;
    html?: string;
  }): Promise<{ success: number; failed: number; results: Array<{ email: string; success: boolean; error?: string }> }> {
    const results = await Promise.all(
      options.to.map(async (email) => {
        const result = await this.sendEmail({
          to: email,
          subject: options.subject,
          text: options.text,
          html: options.html,
        });
        return { email, success: result.success, error: result.message };
      })
    );

    return {
      success: results.filter(r => r.success).length,
      failed: results.filter(r => !r.success).length,
      results,
    };
  }

  /**
   * 获取发送记录
   */
  getRecords(query: {
    to?: string;
    status?: string;
    page?: number;
    pageSize?: number;
  }) {
    let filtered = [...this.records];

    if (query.to) {
      filtered = filtered.filter(r => {
        const toStr = Array.isArray(r.to) ? r.to.join(',') : r.to;
        return toStr.includes(query.to!);
      });
    }
    if (query.status) {
      filtered = filtered.filter(r => r.status === query.status);
    }

    filtered.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    const page = query.page || 1;
    const pageSize = query.pageSize || 20;
    const start = (page - 1) * pageSize;

    return {
      list: filtered.slice(start, start + pageSize),
      total: filtered.length,
      page,
      pageSize,
    };
  }

  /**
   * 获取发送统计
   */
  getStatistics() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayRecords = this.records.filter(r => r.createdAt >= today);

    return {
      total: this.records.length,
      today: todayRecords.length,
      todaySent: todayRecords.filter(r => r.status === 'sent').length,
      todayFailed: todayRecords.filter(r => r.status === 'failed').length,
    };
  }

  /**
   * 测试SMTP连接
   */
  async testConnection(): Promise<{ success: boolean; message: string }> {
    try {
      await this.transporter.verify();
      return { success: true, message: 'SMTP连接正常' };
    } catch (error: any) {
      return { success: false, message: error.message };
    }
  }
}
