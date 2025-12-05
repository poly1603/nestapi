import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, Like, LessThan } from 'typeorm';
import { LoginLog, LoginStatus } from './entities/login-log.entity';
import { QueryLoginLogDto } from './dto/login-log.dto';

@Injectable()
export class LoginLogsService {
  constructor(
    @InjectRepository(LoginLog)
    private readonly loginLogRepository: Repository<LoginLog>,
  ) { }

  async create(data: {
    username: string;
    userId?: string;
    status: LoginStatus;
    ip?: string;
    userAgent?: string;
    failReason?: string;
  }): Promise<LoginLog> {
    // 解析 User-Agent
    const { browser, os } = this.parseUserAgent(data.userAgent || '');

    const log = this.loginLogRepository.create({
      ...data,
      browser,
      os,
    });

    return this.loginLogRepository.save(log);
  }

  async findAll(query: QueryLoginLogDto) {
    const { page = 1, limit = 20, username, ip, status, startTime, endTime } = query;
    const where: any = {};

    if (username) {
      where.username = Like(`%${username}%`);
    }
    if (ip) {
      where.ip = Like(`%${ip}%`);
    }
    if (status) {
      where.status = status;
    }
    if (startTime && endTime) {
      where.loginTime = Between(new Date(startTime), new Date(endTime));
    }

    const [items, total] = await this.loginLogRepository.findAndCount({
      where,
      relations: ['user'],
      order: { loginTime: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      items,
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / limit),
    };
  }

  async findUserLogs(userId: string, limit = 10) {
    return this.loginLogRepository.find({
      where: { userId },
      order: { loginTime: 'DESC' },
      take: limit,
    });
  }

  async recordLogout(userId: string): Promise<void> {
    // 找到最近一次登录记录并更新登出时间
    const lastLogin = await this.loginLogRepository.findOne({
      where: { userId, logoutTime: null as any },
      order: { loginTime: 'DESC' },
    });

    if (lastLogin) {
      lastLogin.logoutTime = new Date();
      await this.loginLogRepository.save(lastLogin);
    }
  }

  async getStatistics(days = 7) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // 总登录次数
    const total = await this.loginLogRepository.count({
      where: { loginTime: Between(startDate, new Date()) },
    });

    // 成功/失败次数
    const successCount = await this.loginLogRepository.count({
      where: {
        loginTime: Between(startDate, new Date()),
        status: LoginStatus.SUCCESS,
      },
    });

    const failedCount = total - successCount;

    // 按日期统计
    const dailyStats = await this.loginLogRepository
      .createQueryBuilder('log')
      .select("DATE(log.loginTime)", 'date')
      .addSelect('COUNT(*)', 'total')
      .addSelect(`SUM(CASE WHEN log.status = 'success' THEN 1 ELSE 0 END)`, 'success')
      .addSelect(`SUM(CASE WHEN log.status = 'failed' THEN 1 ELSE 0 END)`, 'failed')
      .where('log.loginTime >= :startDate', { startDate })
      .groupBy('DATE(log.loginTime)')
      .orderBy('date', 'ASC')
      .getRawMany();

    // 活跃用户数
    const activeUsers = await this.loginLogRepository
      .createQueryBuilder('log')
      .select('COUNT(DISTINCT log.userId)', 'count')
      .where('log.loginTime >= :startDate', { startDate })
      .andWhere('log.status = :status', { status: LoginStatus.SUCCESS })
      .getRawOne();

    return {
      total,
      successCount,
      failedCount,
      successRate: total > 0 ? ((successCount / total) * 100).toFixed(2) : '0',
      activeUsers: activeUsers?.count || 0,
      dailyStats,
    };
  }

  async cleanOldLogs(days = 90): Promise<number> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    const result = await this.loginLogRepository.delete({
      loginTime: LessThan(cutoffDate),
    });

    return result.affected || 0;
  }

  private parseUserAgent(userAgent: string): { browser: string; os: string } {
    let browser = 'Unknown';
    let os = 'Unknown';

    // 简单的 User-Agent 解析
    if (userAgent.includes('Chrome')) {
      browser = 'Chrome';
    } else if (userAgent.includes('Firefox')) {
      browser = 'Firefox';
    } else if (userAgent.includes('Safari')) {
      browser = 'Safari';
    } else if (userAgent.includes('Edge')) {
      browser = 'Edge';
    } else if (userAgent.includes('MSIE') || userAgent.includes('Trident')) {
      browser = 'IE';
    }

    if (userAgent.includes('Windows')) {
      os = 'Windows';
    } else if (userAgent.includes('Mac')) {
      os = 'macOS';
    } else if (userAgent.includes('Linux')) {
      os = 'Linux';
    } else if (userAgent.includes('Android')) {
      os = 'Android';
    } else if (userAgent.includes('iPhone') || userAgent.includes('iPad')) {
      os = 'iOS';
    }

    return { browser, os };
  }
}
