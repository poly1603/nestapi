import { Injectable, LoggerService } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as winston from 'winston';
import 'winston-daily-rotate-file';

@Injectable()
export class WinstonLogger implements LoggerService {
  private logger: winston.Logger;

  constructor(private configService: ConfigService) {
    const logDir = this.configService.get('LOG_DIR', './logs');
    const logLevel = this.configService.get('LOG_LEVEL', 'info');
    const nodeEnv = this.configService.get('NODE_ENV', 'development');

    // 日志格式
    const logFormat = winston.format.combine(
      winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
      winston.format.errors({ stack: true }),
      winston.format.printf(({ level, message, timestamp, context, stack }) => {
        const contextStr = context ? `[${context}]` : '';
        const stackStr = stack ? `\n${stack}` : '';
        return `${timestamp} ${level.toUpperCase()} ${contextStr} ${message}${stackStr}`;
      }),
    );

    // 控制台输出格式（带颜色）
    const consoleFormat = winston.format.combine(
      winston.format.colorize({ all: true }),
      winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
      winston.format.printf(({ level, message, timestamp, context }) => {
        const contextStr = context ? `[${context}]` : '';
        return `${timestamp} ${level} ${contextStr} ${message}`;
      }),
    );

    // 创建日志传输器
    const transports: winston.transport[] = [];

    // 控制台输出
    if (nodeEnv === 'development') {
      transports.push(
        new winston.transports.Console({
          format: consoleFormat,
        }),
      );
    }

    // 文件输出 - 所有日志
    transports.push(
      new winston.transports.DailyRotateFile({
        dirname: logDir,
        filename: 'application-%DATE%.log',
        datePattern: 'YYYY-MM-DD',
        maxSize: '20m',
        maxFiles: '14d',
        format: logFormat,
      }),
    );

    // 文件输出 - 错误日志
    transports.push(
      new winston.transports.DailyRotateFile({
        dirname: logDir,
        filename: 'error-%DATE%.log',
        datePattern: 'YYYY-MM-DD',
        maxSize: '20m',
        maxFiles: '30d',
        level: 'error',
        format: logFormat,
      }),
    );

    // 文件输出 - 访问日志
    transports.push(
      new winston.transports.DailyRotateFile({
        dirname: logDir,
        filename: 'access-%DATE%.log',
        datePattern: 'YYYY-MM-DD',
        maxSize: '50m',
        maxFiles: '7d',
        format: logFormat,
      }),
    );

    this.logger = winston.createLogger({
      level: logLevel,
      transports,
    });
  }

  log(message: string, context?: string) {
    this.logger.info(message, { context });
  }

  error(message: string, trace?: string, context?: string) {
    this.logger.error(message, { context, stack: trace });
  }

  warn(message: string, context?: string) {
    this.logger.warn(message, { context });
  }

  debug(message: string, context?: string) {
    this.logger.debug(message, { context });
  }

  verbose(message: string, context?: string) {
    this.logger.verbose(message, { context });
  }

  // 记录访问日志
  access(message: string, meta?: Record<string, unknown>) {
    this.logger.info(message, { context: 'ACCESS', ...meta });
  }

  // 记录操作日志
  operation(message: string, meta?: Record<string, unknown>) {
    this.logger.info(message, { context: 'OPERATION', ...meta });
  }
}
