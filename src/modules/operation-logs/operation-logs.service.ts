import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, LessThan } from 'typeorm';
import { OperationLog } from './entities/operation-log.entity';

export interface CreateOperationLogDto {
  module: string;
  action: string;
  description?: string;
  method: string;
  path: string;
  params?: string;
  body?: string;
  result?: string;
  status: string;
  errorMessage?: string;
  duration: number;
  userId?: string;
  username?: string;
  ip?: string;
  userAgent?: string;
}

export interface QueryOperationLogDto {
  page?: number;
  pageSize?: number;
  module?: string;
  action?: string;
  status?: string;
  userId?: string;
  startDate?: string;
  endDate?: string;
}

@Injectable()
export class OperationLogsService {
  constructor(
    @InjectRepository(OperationLog)
    private operationLogRepository: Repository<OperationLog>,
  ) { }

  async create(createDto: CreateOperationLogDto): Promise<OperationLog> {
    const log = this.operationLogRepository.create(createDto);
    return this.operationLogRepository.save(log);
  }

  async findAll(queryDto: QueryOperationLogDto) {
    const {
      page = 1,
      pageSize = 10,
      module,
      action,
      status,
      userId,
      startDate,
      endDate,
    } = queryDto;

    const queryBuilder = this.operationLogRepository.createQueryBuilder('log');

    if (module) {
      queryBuilder.andWhere('log.module = :module', { module });
    }

    if (action) {
      queryBuilder.andWhere('log.action = :action', { action });
    }

    if (status) {
      queryBuilder.andWhere('log.status = :status', { status });
    }

    if (userId) {
      queryBuilder.andWhere('log.userId = :userId', { userId });
    }

    if (startDate && endDate) {
      queryBuilder.andWhere('log.createdAt BETWEEN :startDate AND :endDate', {
        startDate: new Date(startDate),
        endDate: new Date(endDate),
      });
    }

    const [items, total] = await queryBuilder
      .orderBy('log.createdAt', 'DESC')
      .skip((page - 1) * pageSize)
      .take(pageSize)
      .getManyAndCount();

    return {
      items,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }

  async findById(id: string): Promise<OperationLog | null> {
    return this.operationLogRepository.findOne({ where: { id } });
  }

  async remove(id: string): Promise<void> {
    await this.operationLogRepository.delete(id);
  }

  async batchRemove(ids: string[]): Promise<void> {
    await this.operationLogRepository.delete(ids);
  }

  async clearOldLogs(days: number): Promise<number> {
    const date = new Date();
    date.setDate(date.getDate() - days);

    const result = await this.operationLogRepository.delete({
      createdAt: LessThan(date),
    });

    return result.affected || 0;
  }

  async getStatistics() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const [totalCount, todayCount, errorCount] = await Promise.all([
      this.operationLogRepository.count(),
      this.operationLogRepository.count({
        where: { createdAt: Between(today, tomorrow) },
      }),
      this.operationLogRepository.count({
        where: { status: 'error' },
      }),
    ]);

    return {
      totalCount,
      todayCount,
      errorCount,
      successRate: totalCount > 0 ? ((totalCount - errorCount) / totalCount * 100).toFixed(2) : '100',
    };
  }
}
