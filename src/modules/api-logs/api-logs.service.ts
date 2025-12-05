import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, Like } from 'typeorm';
import { ApiLog } from './entities/api-log.entity';

@Injectable()
export class ApiLogsService {
  private readonly logger = new Logger(ApiLogsService.name);

  constructor(
    @InjectRepository(ApiLog)
    private apiLogRepository: Repository<ApiLog>,
  ) { }

  /**
   * 记录API日志
   */
  async log(data: {
    method: string;
    path: string;
    query?: string;
    body?: string;
    userId?: string;
    username?: string;
    ip: string;
    userAgent?: string;
    statusCode: number;
    responseTime: number;
    error?: string;
    module?: string;
    action?: string;
  }): Promise<void> {
    try {
      const log = this.apiLogRepository.create(data);
      await this.apiLogRepository.save(log);
    } catch (error) {
      this.logger.error(`记录API日志失败: ${error}`);
    }
  }

  /**
   * 查询API日志
   */
  async findAll(query: {
    path?: string;
    method?: string;
    userId?: string;
    statusCode?: number;
    startDate?: string;
    endDate?: string;
    page?: number;
    pageSize?: number;
  }) {
    const qb = this.apiLogRepository.createQueryBuilder('log');

    if (query.path) {
      qb.andWhere('log.path LIKE :path', { path: `%${query.path}%` });
    }
    if (query.method) {
      qb.andWhere('log.method = :method', { method: query.method });
    }
    if (query.userId) {
      qb.andWhere('log.userId = :userId', { userId: query.userId });
    }
    if (query.statusCode) {
      qb.andWhere('log.statusCode = :statusCode', { statusCode: query.statusCode });
    }
    if (query.startDate && query.endDate) {
      qb.andWhere('log.createdAt BETWEEN :start AND :end', {
        start: new Date(query.startDate),
        end: new Date(query.endDate),
      });
    }

    qb.orderBy('log.createdAt', 'DESC');

    const page = query.page || 1;
    const pageSize = query.pageSize || 20;

    const [list, total] = await qb
      .skip((page - 1) * pageSize)
      .take(pageSize)
      .getManyAndCount();

    return { list, total, page, pageSize };
  }

  /**
   * 获取API统计
   */
  async getStatistics(days: number = 7) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    startDate.setHours(0, 0, 0, 0);

    // 总请求数
    const total = await this.apiLogRepository.count({
      where: { createdAt: Between(startDate, new Date()) },
    });

    // 成功请求数
    const success = await this.apiLogRepository
      .createQueryBuilder('log')
      .where('log.createdAt >= :start', { start: startDate })
      .andWhere('log.statusCode < 400')
      .getCount();

    // 失败请求数
    const failed = total - success;

    // 平均响应时间
    const avgResult = await this.apiLogRepository
      .createQueryBuilder('log')
      .select('AVG(log.responseTime)', 'avg')
      .where('log.createdAt >= :start', { start: startDate })
      .getRawOne();

    // 按天统计
    const dailyStats = await this.apiLogRepository
      .createQueryBuilder('log')
      .select("DATE(log.createdAt)", 'date')
      .addSelect('COUNT(*)', 'count')
      .addSelect('AVG(log.responseTime)', 'avgTime')
      .where('log.createdAt >= :start', { start: startDate })
      .groupBy('date')
      .orderBy('date', 'ASC')
      .getRawMany();

    // 按路径统计
    const pathStats = await this.apiLogRepository
      .createQueryBuilder('log')
      .select('log.path', 'path')
      .addSelect('COUNT(*)', 'count')
      .addSelect('AVG(log.responseTime)', 'avgTime')
      .where('log.createdAt >= :start', { start: startDate })
      .groupBy('log.path')
      .orderBy('count', 'DESC')
      .limit(10)
      .getRawMany();

    // 按状态码统计
    const statusStats = await this.apiLogRepository
      .createQueryBuilder('log')
      .select('log.statusCode', 'statusCode')
      .addSelect('COUNT(*)', 'count')
      .where('log.createdAt >= :start', { start: startDate })
      .groupBy('log.statusCode')
      .orderBy('count', 'DESC')
      .getRawMany();

    return {
      total,
      success,
      failed,
      successRate: total > 0 ? ((success / total) * 100).toFixed(2) + '%' : '0%',
      avgResponseTime: Math.round(avgResult?.avg || 0),
      dailyStats,
      pathStats,
      statusStats,
    };
  }

  /**
   * 获取慢接口
   */
  async getSlowApis(threshold: number = 1000, limit: number = 20) {
    return this.apiLogRepository
      .createQueryBuilder('log')
      .where('log.responseTime >= :threshold', { threshold })
      .orderBy('log.responseTime', 'DESC')
      .limit(limit)
      .getMany();
  }

  /**
   * 获取错误日志
   */
  async getErrorLogs(limit: number = 50) {
    return this.apiLogRepository
      .createQueryBuilder('log')
      .where('log.statusCode >= 400')
      .orderBy('log.createdAt', 'DESC')
      .limit(limit)
      .getMany();
  }

  /**
   * 清理旧日志
   */
  async cleanOldLogs(days: number = 30): Promise<number> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    const result = await this.apiLogRepository
      .createQueryBuilder()
      .delete()
      .where('createdAt < :date', { date: cutoffDate })
      .execute();

    const deleted = result.affected || 0;
    this.logger.log(`清理了 ${deleted} 条旧API日志`);
    return deleted;
  }

  /**
   * 获取用户活动
   */
  async getUserActivity(userId: string, days: number = 7) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const logs = await this.apiLogRepository
      .createQueryBuilder('log')
      .where('log.userId = :userId', { userId })
      .andWhere('log.createdAt >= :start', { start: startDate })
      .orderBy('log.createdAt', 'DESC')
      .limit(100)
      .getMany();

    const dailyActivity = await this.apiLogRepository
      .createQueryBuilder('log')
      .select("DATE(log.createdAt)", 'date')
      .addSelect('COUNT(*)', 'count')
      .where('log.userId = :userId', { userId })
      .andWhere('log.createdAt >= :start', { start: startDate })
      .groupBy('date')
      .orderBy('date', 'ASC')
      .getRawMany();

    return { logs, dailyActivity };
  }
}
