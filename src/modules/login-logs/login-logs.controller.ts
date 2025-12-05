import {
  Controller,
  Get,
  Post,
  Delete,
  Query,
  Param,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { LoginLogsService } from './login-logs.service';
import { QueryLoginLogDto } from './dto/login-log.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('登录日志')
@Controller('login-logs')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
export class LoginLogsController {
  constructor(private readonly loginLogsService: LoginLogsService) { }

  @Get()
  @UseGuards(RolesGuard)
  @Roles('admin', 'super_admin')
  @ApiOperation({ summary: '获取登录日志列表' })
  async findAll(@Query() query: QueryLoginLogDto) {
    return this.loginLogsService.findAll(query);
  }

  @Get('my')
  @ApiOperation({ summary: '获取我的登录记录' })
  async findMyLogs(@CurrentUser('id') userId: string) {
    return this.loginLogsService.findUserLogs(userId);
  }

  @Get('statistics')
  @UseGuards(RolesGuard)
  @Roles('admin', 'super_admin')
  @ApiOperation({ summary: '获取登录统计' })
  async getStatistics(@Query('days') days?: number) {
    return this.loginLogsService.getStatistics(days || 7);
  }

  @Post('clean')
  @UseGuards(RolesGuard)
  @Roles('super_admin')
  @ApiOperation({ summary: '清理旧日志' })
  async cleanOldLogs(@Query('days') days?: number) {
    const deleted = await this.loginLogsService.cleanOldLogs(days || 90);
    return { message: `已清理 ${deleted} 条日志` };
  }
}
