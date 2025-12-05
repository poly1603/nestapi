import { Controller, Get, Query, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ApiLogsService } from './api-logs.service';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('API日志')
@ApiBearerAuth()
@Controller('api-logs')
export class ApiLogsController {
  constructor(private readonly apiLogsService: ApiLogsService) { }

  @Roles('admin')
  @Get()
  @ApiOperation({ summary: '查询API日志' })
  async findAll(
    @Query('path') path?: string,
    @Query('method') method?: string,
    @Query('userId') userId?: string,
    @Query('statusCode') statusCode?: number,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
  ) {
    const result = await this.apiLogsService.findAll({
      path, method, userId, statusCode, startDate, endDate, page, pageSize,
    });
    return { code: 200, message: '获取成功', data: result };
  }

  @Roles('admin')
  @Get('statistics')
  @ApiOperation({ summary: '获取API统计' })
  async getStatistics(@Query('days') days?: number) {
    const result = await this.apiLogsService.getStatistics(days || 7);
    return { code: 200, message: '获取成功', data: result };
  }

  @Roles('admin')
  @Get('slow')
  @ApiOperation({ summary: '获取慢接口' })
  async getSlowApis(
    @Query('threshold') threshold?: number,
    @Query('limit') limit?: number,
  ) {
    const result = await this.apiLogsService.getSlowApis(threshold, limit);
    return { code: 200, message: '获取成功', data: result };
  }

  @Roles('admin')
  @Get('errors')
  @ApiOperation({ summary: '获取错误日志' })
  async getErrorLogs(@Query('limit') limit?: number) {
    const result = await this.apiLogsService.getErrorLogs(limit);
    return { code: 200, message: '获取成功', data: result };
  }

  @Roles('admin')
  @Get('user-activity')
  @ApiOperation({ summary: '获取用户活动' })
  async getUserActivity(
    @Query('userId') userId: string,
    @Query('days') days?: number,
  ) {
    const result = await this.apiLogsService.getUserActivity(userId, days);
    return { code: 200, message: '获取成功', data: result };
  }

  @Roles('admin')
  @Post('clean')
  @ApiOperation({ summary: '清理旧日志' })
  async cleanOldLogs(@Body() body: { days?: number }) {
    const deleted = await this.apiLogsService.cleanOldLogs(body.days);
    return { code: 200, message: `清理了 ${deleted} 条日志` };
  }
}
