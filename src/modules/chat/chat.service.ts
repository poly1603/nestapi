import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ChatMessage } from './entities/chat-message.entity';
import { ChatRoom } from './entities/chat-room.entity';

@Injectable()
export class ChatService {
  private readonly logger = new Logger(ChatService.name);

  constructor(
    @InjectRepository(ChatMessage)
    private messageRepository: Repository<ChatMessage>,
    @InjectRepository(ChatRoom)
    private roomRepository: Repository<ChatRoom>,
  ) { }

  /**
   * 创建房间
   */
  async createRoom(data: {
    name: string;
    type: 'private' | 'group' | 'public';
    members?: string[];
    creatorId?: string;
    description?: string;
  }): Promise<ChatRoom> {
    const room = this.roomRepository.create({
      ...data,
      members: data.members || [],
    });
    return this.roomRepository.save(room);
  }

  /**
   * 获取用户的房间列表
   */
  async getUserRooms(userId: string): Promise<ChatRoom[]> {
    const rooms = await this.roomRepository
      .createQueryBuilder('room')
      .where('room.isActive = :active', { active: true })
      .andWhere('(room.type = :public OR JSON_CONTAINS(room.members, :userId))', {
        public: 'public',
        userId: JSON.stringify(userId),
      })
      .orderBy('room.lastMessageAt', 'DESC')
      .getMany();

    return rooms;
  }

  /**
   * 获取房间信息
   */
  async getRoom(roomId: string): Promise<ChatRoom | null> {
    return this.roomRepository.findOne({ where: { id: roomId } });
  }

  /**
   * 加入房间
   */
  async joinRoom(roomId: string, userId: string): Promise<boolean> {
    const room = await this.roomRepository.findOne({ where: { id: roomId } });
    if (!room) return false;

    if (!room.members) {
      room.members = [];
    }

    if (!room.members.includes(userId)) {
      room.members.push(userId);
      await this.roomRepository.save(room);
    }

    return true;
  }

  /**
   * 离开房间
   */
  async leaveRoom(roomId: string, userId: string): Promise<boolean> {
    const room = await this.roomRepository.findOne({ where: { id: roomId } });
    if (!room) return false;

    room.members = (room.members || []).filter(id => id !== userId);
    await this.roomRepository.save(room);

    return true;
  }

  /**
   * 保存消息
   */
  async saveMessage(data: {
    roomId: string;
    senderId: string;
    content: string;
    type?: string;
    receiverId?: string;
    extra?: Record<string, any>;
  }): Promise<ChatMessage> {
    const message = this.messageRepository.create({
      roomId: data.roomId,
      senderId: data.senderId,
      receiverId: data.receiverId,
      content: data.content,
      type: data.type || 'text',
      extra: data.extra,
    });

    const saved = await this.messageRepository.save(message);

    // 更新房间最后消息
    await this.roomRepository.update(data.roomId, {
      lastMessageAt: new Date(),
      lastMessage: data.content.substring(0, 100),
    });

    return saved;
  }

  /**
   * 获取房间消息历史
   */
  async getRoomMessages(
    roomId: string,
    page: number = 1,
    pageSize: number = 20,
  ) {
    const [list, total] = await this.messageRepository.findAndCount({
      where: { roomId },
      relations: ['sender'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });

    return {
      list: list.reverse(), // 返回正序
      total,
      page,
      pageSize,
    };
  }

  /**
   * 获取私聊消息
   */
  async getPrivateMessages(userId1: string, userId2: string, page: number = 1, pageSize: number = 20) {
    const roomId = [userId1, userId2].sort().join('-');
    return this.getRoomMessages(roomId, page, pageSize);
  }

  /**
   * 标记消息已读
   */
  async markMessagesRead(messageIds: string[], userId: string) {
    await this.messageRepository
      .createQueryBuilder()
      .update()
      .set({ isRead: true, readAt: new Date() })
      .where('id IN (:...ids)', { ids: messageIds })
      .andWhere('receiverId = :userId', { userId })
      .execute();
  }

  /**
   * 获取未读消息数
   */
  async getUnreadCount(userId: string, roomId?: string): Promise<number> {
    const qb = this.messageRepository
      .createQueryBuilder('msg')
      .where('msg.receiverId = :userId', { userId })
      .andWhere('msg.isRead = :isRead', { isRead: false });

    if (roomId) {
      qb.andWhere('msg.roomId = :roomId', { roomId });
    }

    return qb.getCount();
  }

  /**
   * 删除消息
   */
  async deleteMessage(messageId: string, userId: string): Promise<boolean> {
    const result = await this.messageRepository.delete({
      id: messageId,
      senderId: userId,
    });
    return (result.affected ?? 0) > 0;
  }

  /**
   * 获取统计信息
   */
  async getStatistics() {
    const totalRooms = await this.roomRepository.count();
    const totalMessages = await this.messageRepository.count();

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayMessages = await this.messageRepository
      .createQueryBuilder('msg')
      .where('msg.createdAt >= :today', { today })
      .getCount();

    return {
      totalRooms,
      totalMessages,
      todayMessages,
    };
  }
}
