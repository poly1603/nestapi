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
import { OnlineUsersService } from './online-users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('在线用户')
@Controller('online-users')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'super_admin')
@ApiBearerAuth('JWT-auth')
export class OnlineUsersController {
  constructor(private readonly onlineUsersService: OnlineUsersService) { }

  @Get()
  @ApiOperation({ summary: '获取在线用户列表' })
  async findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('username') username?: string,
  ) {
    return this.onlineUsersService.getOnlineUsers({ page, limit, username });
  }

  @Get('count')
  @ApiOperation({ summary: '获取在线用户数量' })
  async getCount() {
    const count = await this.onlineUsersService.getOnlineCount();
    return { count };
  }

  @Get('statistics')
  @ApiOperation({ summary: '获取在线用户统计' })
  async getStatistics() {
    return this.onlineUsersService.getStatistics();
  }

  @Delete(':userId')
  @Roles('super_admin')
  @ApiOperation({ summary: '强制用户下线' })
  async forceLogout(@Param('userId') userId: string) {
    const removed = await this.onlineUsersService.removeUserByUserId(userId);
    return { message: `已将用户的 ${removed} 个会话强制下线` };
  }

  @Post('cleanup')
  @Roles('super_admin')
  @ApiOperation({ summary: '清理超时会话' })
  async cleanup(@Query('timeout') timeout?: number) {
    const cleaned = await this.onlineUsersService.cleanupInactiveUsers(timeout || 30);
    return { message: `已清理 ${cleaned} 个超时会话` };
  }
}
