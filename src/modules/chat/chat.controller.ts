import { Controller, Get, Post, Delete, Body, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ChatService } from './chat.service';
import { ChatGateway } from './chat.gateway';

@ApiTags('聊天')
@ApiBearerAuth()
@Controller('chat')
export class ChatController {
  constructor(
    private readonly chatService: ChatService,
    private readonly chatGateway: ChatGateway,
  ) { }

  @Post('rooms')
  @ApiOperation({ summary: '创建聊天室' })
  async createRoom(
    @Body() body: {
      name: string;
      type: 'private' | 'group' | 'public';
      members?: string[];
      creatorId?: string;
      description?: string;
    },
  ) {
    const room = await this.chatService.createRoom(body);
    return { code: 200, message: '创建成功', data: room };
  }

  @Get('rooms')
  @ApiOperation({ summary: '获取用户房间列表' })
  async getUserRooms(@Query('userId') userId: string) {
    const rooms = await this.chatService.getUserRooms(userId);
    return { code: 200, message: '获取成功', data: rooms };
  }

  @Get('rooms/:id')
  @ApiOperation({ summary: '获取房间详情' })
  async getRoom(@Param('id') id: string) {
    const room = await this.chatService.getRoom(id);
    return { code: 200, message: '获取成功', data: room };
  }

  @Post('rooms/:id/join')
  @ApiOperation({ summary: '加入房间' })
  async joinRoom(@Param('id') id: string, @Body() body: { userId: string }) {
    await this.chatService.joinRoom(id, body.userId);
    return { code: 200, message: '加入成功' };
  }

  @Post('rooms/:id/leave')
  @ApiOperation({ summary: '离开房间' })
  async leaveRoom(@Param('id') id: string, @Body() body: { userId: string }) {
    await this.chatService.leaveRoom(id, body.userId);
    return { code: 200, message: '离开成功' };
  }

  @Get('rooms/:id/messages')
  @ApiOperation({ summary: '获取房间消息历史' })
  async getRoomMessages(
    @Param('id') id: string,
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
  ) {
    const result = await this.chatService.getRoomMessages(id, page, pageSize);
    return { code: 200, message: '获取成功', data: result };
  }

  @Get('private/:userId1/:userId2')
  @ApiOperation({ summary: '获取私聊消息' })
  async getPrivateMessages(
    @Param('userId1') userId1: string,
    @Param('userId2') userId2: string,
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
  ) {
    const result = await this.chatService.getPrivateMessages(userId1, userId2, page, pageSize);
    return { code: 200, message: '获取成功', data: result };
  }

  @Get('unread/:userId')
  @ApiOperation({ summary: '获取未读消息数' })
  async getUnreadCount(
    @Param('userId') userId: string,
    @Query('roomId') roomId?: string,
  ) {
    const count = await this.chatService.getUnreadCount(userId, roomId);
    return { code: 200, message: '获取成功', data: { count } };
  }

  @Delete('messages/:id')
  @ApiOperation({ summary: '删除消息' })
  async deleteMessage(
    @Param('id') id: string,
    @Body() body: { userId: string },
  ) {
    const success = await this.chatService.deleteMessage(id, body.userId);
    return { code: success ? 200 : 400, message: success ? '删除成功' : '删除失败' };
  }

  @Get('statistics')
  @ApiOperation({ summary: '获取聊天统计' })
  async getStatistics() {
    const stats = await this.chatService.getStatistics();
    return { code: 200, message: '获取成功', data: stats };
  }

  @Get('online/count')
  @ApiOperation({ summary: '获取在线用户数' })
  getOnlineCount() {
    const count = this.chatGateway.getOnlineCount();
    return { code: 200, message: '获取成功', data: { count } };
  }

  @Post('broadcast')
  @ApiOperation({ summary: '全局广播消息' })
  broadcast(@Body() body: { event: string; data: any }) {
    this.chatGateway.broadcast(body.event, body.data);
    return { code: 200, message: '广播成功' };
  }
}
