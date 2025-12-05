import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';
import { ChatService } from './chat.service';

interface OnlineUser {
  odId: string;
  userId: string;
  username: string;
  rooms: string[];
  connectedAt: Date;
}

@WebSocketGateway({
  cors: {
    origin: '*',
  },
  namespace: '/chat',
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(ChatGateway.name);
  private onlineUsers = new Map<string, OnlineUser>();

  constructor(private readonly chatService: ChatService) { }

  // 连接建立
  handleConnection(client: Socket) {
    this.logger.log(`客户端连接: ${client.id}`);
  }

  // 连接断开
  handleDisconnect(client: Socket) {
    const user = this.onlineUsers.get(client.id);
    if (user) {
      // 通知其所在房间的用户
      user.rooms.forEach(roomId => {
        this.server.to(roomId).emit('userLeft', {
          userId: user.userId,
          username: user.username,
          roomId,
        });
      });
      this.onlineUsers.delete(client.id);
    }
    this.logger.log(`客户端断开: ${client.id}`);
  }

  // 用户认证并上线
  @SubscribeMessage('auth')
  handleAuth(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { userId: string; username: string; token?: string },
  ) {
    // 这里应该验证token，简化处理
    this.onlineUsers.set(client.id, {
      odId: client.id,
      userId: data.userId,
      username: data.username,
      rooms: [],
      connectedAt: new Date(),
    });

    client.emit('authSuccess', { message: '认证成功' });
    this.logger.log(`用户认证: ${data.username} (${data.userId})`);
  }

  // 加入房间
  @SubscribeMessage('joinRoom')
  async handleJoinRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomId: string },
  ) {
    const user = this.onlineUsers.get(client.id);
    if (!user) {
      client.emit('error', { message: '请先认证' });
      return;
    }

    client.join(data.roomId);

    if (!user.rooms.includes(data.roomId)) {
      user.rooms.push(data.roomId);
    }

    // 获取房间历史消息
    const history = await this.chatService.getRoomMessages(data.roomId, 1, 50);

    client.emit('joinedRoom', {
      roomId: data.roomId,
      history: history.list,
    });

    // 通知其他人
    client.to(data.roomId).emit('userJoined', {
      userId: user.userId,
      username: user.username,
      roomId: data.roomId,
    });

    this.logger.log(`${user.username} 加入房间: ${data.roomId}`);
  }

  // 离开房间
  @SubscribeMessage('leaveRoom')
  handleLeaveRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomId: string },
  ) {
    const user = this.onlineUsers.get(client.id);
    if (!user) return;

    client.leave(data.roomId);
    user.rooms = user.rooms.filter(r => r !== data.roomId);

    client.to(data.roomId).emit('userLeft', {
      userId: user.userId,
      username: user.username,
      roomId: data.roomId,
    });

    this.logger.log(`${user.username} 离开房间: ${data.roomId}`);
  }

  // 发送消息
  @SubscribeMessage('sendMessage')
  async handleMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: {
      roomId: string;
      content: string;
      type?: string;
      receiverId?: string;
      extra?: Record<string, any>;
    },
  ) {
    const user = this.onlineUsers.get(client.id);
    if (!user) {
      client.emit('error', { message: '请先认证' });
      return;
    }

    // 保存消息
    const message = await this.chatService.saveMessage({
      roomId: data.roomId,
      senderId: user.userId,
      content: data.content,
      type: data.type || 'text',
      receiverId: data.receiverId,
      extra: data.extra,
    });

    // 广播消息
    this.server.to(data.roomId).emit('newMessage', {
      ...message,
      senderName: user.username,
    });

    this.logger.log(`消息: ${user.username} -> ${data.roomId}: ${data.content.substring(0, 50)}`);
  }

  // 私聊消息
  @SubscribeMessage('privateMessage')
  async handlePrivateMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: {
      receiverId: string;
      content: string;
      type?: string;
      extra?: Record<string, any>;
    },
  ) {
    const user = this.onlineUsers.get(client.id);
    if (!user) {
      client.emit('error', { message: '请先认证' });
      return;
    }

    // 生成私聊房间ID
    const roomId = [user.userId, data.receiverId].sort().join('-');

    // 保存消息
    const message = await this.chatService.saveMessage({
      roomId,
      senderId: user.userId,
      receiverId: data.receiverId,
      content: data.content,
      type: data.type || 'text',
      extra: data.extra,
    });

    // 发送给接收者
    const receiverSocket = Array.from(this.onlineUsers.entries())
      .find(([_, u]) => u.userId === data.receiverId);

    if (receiverSocket) {
      this.server.to(receiverSocket[0]).emit('privateMessage', {
        ...message,
        senderName: user.username,
      });
    }

    // 回执给发送者
    client.emit('messageSent', message);
  }

  // 标记消息已读
  @SubscribeMessage('markRead')
  async handleMarkRead(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { messageIds: string[] },
  ) {
    const user = this.onlineUsers.get(client.id);
    if (!user) return;

    await this.chatService.markMessagesRead(data.messageIds, user.userId);
    client.emit('messagesRead', { messageIds: data.messageIds });
  }

  // 正在输入
  @SubscribeMessage('typing')
  handleTyping(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomId: string; isTyping: boolean },
  ) {
    const user = this.onlineUsers.get(client.id);
    if (!user) return;

    client.to(data.roomId).emit('userTyping', {
      userId: user.userId,
      username: user.username,
      isTyping: data.isTyping,
    });
  }

  // 获取在线用户
  @SubscribeMessage('getOnlineUsers')
  handleGetOnlineUsers(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomId?: string },
  ) {
    let users: OnlineUser[];

    if (data.roomId) {
      users = Array.from(this.onlineUsers.values())
        .filter(u => u.rooms.includes(data.roomId!));
    } else {
      users = Array.from(this.onlineUsers.values());
    }

    client.emit('onlineUsers', {
      count: users.length,
      users: users.map(u => ({
        odId: u.odId,
        username: u.username,
        connectedAt: u.connectedAt,
      })),
    });
  }

  // 获取在线用户数量（供外部调用）
  getOnlineCount(): number {
    return this.onlineUsers.size;
  }

  // 向指定用户发送消息（供外部调用）
  sendToUser(userId: string, event: string, data: any) {
    const userEntry = Array.from(this.onlineUsers.entries())
      .find(([_, u]) => u.userId === userId);

    if (userEntry) {
      this.server.to(userEntry[0]).emit(event, data);
      return true;
    }
    return false;
  }

  // 向房间广播（供外部调用）
  broadcastToRoom(roomId: string, event: string, data: any) {
    this.server.to(roomId).emit(event, data);
  }

  // 全局广播（供外部调用）
  broadcast(event: string, data: any) {
    this.server.emit(event, data);
  }
}
