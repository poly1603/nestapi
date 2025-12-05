import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { OperationLogsService, QueryOperationLogDto } from './operation-logs.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('操作日志')
@Controller('operation-logs')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth('JWT-auth')
export class OperationLogsController {
  constructor(private readonly operationLogsService: OperationLogsService) { }

  @Get()
  @Roles('admin', 'super_admin')
  @ApiOperation({ summary: '获取操作日志列表' })
  findAll(@Query() queryDto: QueryOperationLogDto) {
    return this.operationLogsService.findAll(queryDto);
  }

  @Get('statistics')
  @Roles('admin', 'super_admin')
  @ApiOperation({ summary: '获取操作日志统计' })
  getStatistics() {
    return this.operationLogsService.getStatistics();
  }

  @Get(':id')
  @Roles('admin', 'super_admin')
  @ApiOperation({ summary: '获取操作日志详情' })
  findOne(@Param('id') id: string) {
    return this.operationLogsService.findById(id);
  }

  @Delete(':id')
  @Roles('super_admin')
  @ApiOperation({ summary: '删除操作日志' })
  remove(@Param('id') id: string) {
    return this.operationLogsService.remove(id);
  }

  @Delete('batch')
  @Roles('super_admin')
  @ApiOperation({ summary: '批量删除操作日志' })
  batchRemove(@Body('ids') ids: string[]) {
    return this.operationLogsService.batchRemove(ids);
  }

  @Post('clear')
  @Roles('super_admin')
  @ApiOperation({ summary: '清理旧日志' })
  clearOldLogs(@Body('days') days: number = 30) {
    return this.operationLogsService.clearOldLogs(days);
  }
}
