import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SystemService } from './system.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Public } from '../../common/decorators/public.decorator';

@ApiTags('系统信息')
@Controller('system')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth('JWT-auth')
export class SystemController {
  constructor(private readonly systemService: SystemService) { }

  @Get('info')
  @Roles('admin', 'super_admin')
  @ApiOperation({ summary: '获取系统信息' })
  getSystemInfo() {
    return this.systemService.getSystemInfo();
  }

  @Get('process')
  @Roles('admin', 'super_admin')
  @ApiOperation({ summary: '获取进程信息' })
  getProcessInfo() {
    return this.systemService.getProcessInfo();
  }

  @Get('environment')
  @Roles('admin', 'super_admin')
  @ApiOperation({ summary: '获取环境信息' })
  getEnvironmentInfo() {
    return this.systemService.getEnvironmentInfo();
  }

  @Get('health')
  @Public()
  @ApiOperation({ summary: '健康检查' })
  healthCheck() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
    };
  }
}
