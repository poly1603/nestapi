import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Request } from 'express';
import { WinstonLogger } from '../logger/winston.logger';

/**
 * 日志记录拦截器
 * 记录所有请求的访问日志
 */
@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  constructor(private readonly logger: WinstonLogger) { }

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const ctx = context.switchToHttp();
    const request = ctx.getRequest<Request>();
    const { method, url, ip, headers } = request;
    const userAgent = headers['user-agent'] || '';
    const startTime = Date.now();

    // 获取用户信息（如果已认证）
    const user = (request as Request & { user?: { id: string; username: string } }).user;
    const userId = user?.id || 'anonymous';
    const username = user?.username || 'anonymous';

    return next.handle().pipe(
      tap({
        next: () => {
          const duration = Date.now() - startTime;
          this.logger.access(
            `${method} ${url} - ${duration}ms`,
            {
              method,
              url,
              ip,
              userAgent,
              userId,
              username,
              duration,
              status: 'success',
            },
          );
        },
        error: error => {
          const duration = Date.now() - startTime;
          this.logger.access(
            `${method} ${url} - ${duration}ms - ERROR`,
            {
              method,
              url,
              ip,
              userAgent,
              userId,
              username,
              duration,
              status: 'error',
              error: error.message,
            },
          );
        },
      }),
    );
  }
}
