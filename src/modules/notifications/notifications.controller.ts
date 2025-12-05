import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { NotificationsService } from './notifications.service';
import { CreateNotificationDto, QueryNotificationDto, MarkReadDto } from './dto/notification.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('通知消息')
@Controller('notifications')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) { }

  @Post()
  @UseGuards(RolesGuard)
  @Roles('admin', 'super_admin')
  @ApiOperation({ summary: '发送通知' })
  async create(
    @Body() createDto: CreateNotificationDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.notificationsService.create(createDto, userId);
  }

  @Get()
  @ApiOperation({ summary: '获取我的通知列表' })
  async findAll(
    @Query() query: QueryNotificationDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.notificationsService.findUserNotifications(userId, query);
  }

  @Get('unread-count')
  @ApiOperation({ summary: '获取未读数量' })
  async getUnreadCount(@CurrentUser('id') userId: string) {
    const count = await this.notificationsService.getUnreadCount(userId);
    return { count };
  }

  @Get('statistics')
  @ApiOperation({ summary: '获取通知统计' })
  async getStatistics(@CurrentUser('id') userId: string) {
    return this.notificationsService.getStatistics(userId);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取通知详情' })
  async findOne(@Param('id') id: string) {
    return this.notificationsService.findOne(id);
  }

  @Post('mark-read')
  @ApiOperation({ summary: '标记为已读' })
  async markAsRead(
    @Body() markReadDto: MarkReadDto,
    @CurrentUser('id') userId: string,
  ) {
    await this.notificationsService.markAsRead(markReadDto.ids, userId);
    return { message: '标记成功' };
  }

  @Post('mark-all-read')
  @ApiOperation({ summary: '全部标记为已读' })
  async markAllAsRead(@CurrentUser('id') userId: string) {
    await this.notificationsService.markAllAsRead(userId);
    return { message: '全部标记成功' };
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除通知' })
  async remove(@Param('id') id: string) {
    await this.notificationsService.remove(id);
    return { message: '删除成功' };
  }
}
