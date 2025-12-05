import { Injectable, NestInterceptor, ExecutionContext, CallHandler, Logger } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { ApiLogsService } from './api-logs.service';

@Injectable()
export class ApiLogsInterceptor implements NestInterceptor {
  private readonly logger = new Logger(ApiLogsInterceptor.name);

  // 不记录的路径
  private readonly excludePaths = [
    '/api/v1/system/health',
    '/api/v1/api-logs',
  ];

  constructor(private readonly apiLogsService: ApiLogsService) { }

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();
    const startTime = Date.now();

    // 检查是否需要记录
    if (this.shouldSkip(request.path)) {
      return next.handle();
    }

    return next.handle().pipe(
      tap(() => {
        this.logRequest(request, response.statusCode, startTime);
      }),
      catchError((error) => {
        this.logRequest(request, error.status || 500, startTime, error.message);
        throw error;
      }),
    );
  }

  private shouldSkip(path: string): boolean {
    return this.excludePaths.some(p => path.startsWith(p));
  }

  private logRequest(
    request: any,
    statusCode: number,
    startTime: number,
    error?: string,
  ) {
    const responseTime = Date.now() - startTime;
    const user = request.user;

    // 过滤敏感字段
    let body = request.body;
    if (body) {
      body = { ...body };
      if (body.password) body.password = '***';
      if (body.token) body.token = '***';
    }

    this.apiLogsService.log({
      method: request.method,
      path: request.path,
      query: JSON.stringify(request.query),
      body: body ? JSON.stringify(body) : undefined,
      userId: user?.id,
      username: user?.username,
      ip: this.getClientIp(request),
      userAgent: request.headers['user-agent'],
      statusCode,
      responseTime,
      error,
      module: this.getModule(request.path),
      action: this.getAction(request.method, request.path),
    });
  }

  private getClientIp(request: any): string {
    return (
      request.headers['x-forwarded-for']?.split(',')[0] ||
      request.headers['x-real-ip'] ||
      request.connection?.remoteAddress ||
      request.ip ||
      'unknown'
    );
  }

  private getModule(path: string): string {
    const parts = path.split('/').filter(Boolean);
    // /api/v1/users -> users
    if (parts.length >= 3) {
      return parts[2];
    }
    return 'unknown';
  }

  private getAction(method: string, path: string): string {
    const methodActions: Record<string, string> = {
      GET: '查询',
      POST: '创建',
      PUT: '更新',
      PATCH: '修改',
      DELETE: '删除',
    };
    return methodActions[method] || method;
  }
}
