import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { WinstonLogger } from '../logger/winston.logger';

/**
 * 统一响应结构
 */
interface ErrorResponse {
  code: number;
  message: string;
  data: null;
  timestamp: string;
  path: string;
  method: string;
  errors?: unknown;
}

/**
 * HTTP 异常过滤器
 * 统一处理所有 HTTP 异常，返回统一格式的响应
 */
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  constructor(private readonly logger: WinstonLogger) { }

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = '服务器内部错误';
    let errors: unknown = null;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
      } else if (typeof exceptionResponse === 'object') {
        const responseObj = exceptionResponse as Record<string, unknown>;
        message = (responseObj.message as string) || exception.message;
        errors = responseObj.errors || null;
      }
    } else if (exception instanceof Error) {
      message = exception.message;
    }

    // 记录错误日志
    this.logger.error(
      `${request.method} ${request.url} - ${status} - ${message}`,
      exception instanceof Error ? exception.stack : undefined,
      'HttpExceptionFilter',
    );

    // 构建统一响应
    const errorResponse: ErrorResponse = {
      code: status,
      message: this.getErrorMessage(status, message),
      data: null,
      timestamp: new Date().toISOString(),
      path: request.url,
      method: request.method,
    };

    if (errors) {
      errorResponse.errors = errors;
    }

    response.status(status).json(errorResponse);
  }

  /**
   * 获取友好的错误消息
   */
  private getErrorMessage(status: number, defaultMessage: string): string {
    const messages: Record<number, string> = {
      400: '请求参数错误',
      401: '未授权，请先登录',
      403: '禁止访问',
      404: '资源不存在',
      405: '请求方法不允许',
      409: '资源冲突',
      422: '参数验证失败',
      429: '请求过于频繁，请稍后再试',
      500: '服务器内部错误',
      502: '网关错误',
      503: '服务不可用',
      504: '网关超时',
    };

    // 如果是验证错误等，使用原始消息
    if (status === 400 || status === 422) {
      return defaultMessage;
    }

    return messages[status] || defaultMessage;
  }
}
