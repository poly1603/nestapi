import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v4 as uuidv4 } from 'uuid';

interface SmsCode {
  code: string;
  phone: string;
  type: string;
  createdAt: number;
  attempts: number;
}

export interface SmsRecord {
  id: string;
  phone: string;
  type: string;
  content: string;
  status: 'pending' | 'sent' | 'failed';
  provider: string;
  createdAt: Date;
  sentAt?: Date;
  error?: string;
}

@Injectable()
export class SmsService {
  private readonly logger = new Logger(SmsService.name);

  // 验证码存储（生产环境应使用Redis）
  private codeStore = new Map<string, SmsCode>();
  // 发送记录
  private records: SmsRecord[] = [];

  // 验证码有效期（5分钟）
  private readonly CODE_EXPIRE = 5 * 60 * 1000;
  // 最大尝试次数
  private readonly MAX_ATTEMPTS = 5;
  // 发送间隔（60秒）
  private readonly SEND_INTERVAL = 60 * 1000;

  constructor(private configService: ConfigService) {
    // 定期清理
    setInterval(() => this.cleanExpired(), 60 * 1000);
  }

  /**
   * 发送验证码
   */
  async sendVerificationCode(
    phone: string,
    type: 'login' | 'register' | 'reset' | 'bind' = 'login'
  ): Promise<{ success: boolean; message: string; expireIn?: number }> {
    // 检查发送频率
    const key = `${phone}:${type}`;
    const existing = this.codeStore.get(key);

    if (existing && Date.now() - existing.createdAt < this.SEND_INTERVAL) {
      const waitTime = Math.ceil((this.SEND_INTERVAL - (Date.now() - existing.createdAt)) / 1000);
      return {
        success: false,
        message: `请${waitTime}秒后再试`
      };
    }

    // 生成6位验证码
    const code = Math.random().toString().slice(2, 8);

    // 构建短信内容
    const typeNames = {
      login: '登录',
      register: '注册',
      reset: '重置密码',
      bind: '绑定手机',
    };
    const content = `您的${typeNames[type]}验证码是：${code}，5分钟内有效，请勿泄露给他人。`;

    // 调用短信服务商API（这里模拟发送）
    const result = await this.callSmsProvider(phone, content);

    // 记录发送
    this.records.push({
      id: uuidv4(),
      phone,
      type,
      content,
      status: result.success ? 'sent' : 'failed',
      provider: 'mock',
      createdAt: new Date(),
      sentAt: result.success ? new Date() : undefined,
      error: result.error,
    });

    if (result.success) {
      // 存储验证码
      this.codeStore.set(key, {
        code,
        phone,
        type,
        createdAt: Date.now(),
        attempts: 0,
      });

      this.logger.log(`验证码已发送: ${phone} -> ${code}`);

      return {
        success: true,
        message: '验证码发送成功',
        expireIn: 300,
      };
    } else {
      return {
        success: false,
        message: result.error || '发送失败，请稍后重试'
      };
    }
  }

  /**
   * 验证验证码
   */
  verifyCode(
    phone: string,
    code: string,
    type: 'login' | 'register' | 'reset' | 'bind' = 'login'
  ): { success: boolean; message: string } {
    const key = `${phone}:${type}`;
    const stored = this.codeStore.get(key);

    if (!stored) {
      return { success: false, message: '验证码不存在或已过期' };
    }

    // 检查过期
    if (Date.now() - stored.createdAt > this.CODE_EXPIRE) {
      this.codeStore.delete(key);
      return { success: false, message: '验证码已过期' };
    }

    // 检查尝试次数
    if (stored.attempts >= this.MAX_ATTEMPTS) {
      this.codeStore.delete(key);
      return { success: false, message: '验证次数过多，请重新获取' };
    }

    // 验证
    if (stored.code === code) {
      this.codeStore.delete(key);
      return { success: true, message: '验证成功' };
    } else {
      stored.attempts++;
      return { success: false, message: '验证码错误' };
    }
  }

  /**
   * 发送自定义短信
   */
  async sendCustomSms(phone: string, content: string): Promise<{ success: boolean; message: string }> {
    const result = await this.callSmsProvider(phone, content);

    this.records.push({
      id: uuidv4(),
      phone,
      type: 'custom',
      content,
      status: result.success ? 'sent' : 'failed',
      provider: 'mock',
      createdAt: new Date(),
      sentAt: result.success ? new Date() : undefined,
      error: result.error,
    });

    return {
      success: result.success,
      message: result.success ? '发送成功' : (result.error || '发送失败'),
    };
  }

  /**
   * 批量发送短信
   */
  async sendBatchSms(phones: string[], content: string): Promise<{
    success: number;
    failed: number;
    results: Array<{ phone: string; success: boolean; error?: string }>;
  }> {
    const results = await Promise.all(
      phones.map(async (phone) => {
        const result = await this.sendCustomSms(phone, content);
        return { phone, success: result.success, error: result.message };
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
    phone?: string;
    type?: string;
    status?: string;
    page?: number;
    pageSize?: number;
  }) {
    let filtered = [...this.records];

    if (query.phone) {
      filtered = filtered.filter(r => r.phone.includes(query.phone!));
    }
    if (query.type) {
      filtered = filtered.filter(r => r.type === query.type);
    }
    if (query.status) {
      filtered = filtered.filter(r => r.status === query.status);
    }

    // 倒序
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
      byType: {
        login: this.records.filter(r => r.type === 'login').length,
        register: this.records.filter(r => r.type === 'register').length,
        reset: this.records.filter(r => r.type === 'reset').length,
        bind: this.records.filter(r => r.type === 'bind').length,
        custom: this.records.filter(r => r.type === 'custom').length,
      },
    };
  }

  /**
   * 调用短信服务商API（模拟）
   */
  private async callSmsProvider(phone: string, content: string): Promise<{ success: boolean; error?: string }> {
    // 这里应该调用实际的短信服务商API
    // 如阿里云、腾讯云、云片等

    // 模拟发送
    this.logger.debug(`[SMS] ${phone}: ${content}`);

    // 模拟成功率 95%
    if (Math.random() > 0.05) {
      return { success: true };
    } else {
      return { success: false, error: '网络错误' };
    }
  }

  /**
   * 清理过期数据
   */
  private cleanExpired() {
    const now = Date.now();
    for (const [key, data] of this.codeStore) {
      if (now - data.createdAt > this.CODE_EXPIRE) {
        this.codeStore.delete(key);
      }
    }

    // 只保留最近7天的记录
    const sevenDaysAgo = new Date(now - 7 * 24 * 60 * 60 * 1000);
    this.records = this.records.filter(r => r.createdAt >= sevenDaysAgo);
  }
}
