import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In, IsNull, LessThan } from 'typeorm';
import { Notification, NotificationType } from './entities/notification.entity';
import { CreateNotificationDto, QueryNotificationDto } from './dto/notification.dto';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification)
    private readonly notificationRepository: Repository<Notification>,
  ) { }

  async create(createDto: CreateNotificationDto, senderId?: string): Promise<Notification[]> {
    const { receiverIds, ...data } = createDto;
    const notifications: Notification[] = [];

    if (receiverIds && receiverIds.length > 0) {
      // 发送给指定用户
      for (const receiverId of receiverIds) {
        const notification = this.notificationRepository.create({
          ...data,
          receiverId,
          senderId,
          expiredAt: createDto.expiredAt ? new Date(createDto.expiredAt) : null,
        });
        notifications.push(notification);
      }
    } else {
      // 全员通知
      const notification = this.notificationRepository.create({
        ...data,
        senderId,
        expiredAt: createDto.expiredAt ? new Date(createDto.expiredAt) : null,
      });
      notifications.push(notification);
    }

    return this.notificationRepository.save(notifications);
  }

  async findUserNotifications(userId: string, query: QueryNotificationDto) {
    const { page = 1, limit = 20, type, isRead } = query;

    const qb = this.notificationRepository
      .createQueryBuilder('n')
      .leftJoinAndSelect('n.sender', 'sender')
      .where('(n.receiverId = :userId OR n.receiverId IS NULL)', { userId })
      .andWhere('(n.expiredAt IS NULL OR n.expiredAt > :now)', { now: new Date() });

    if (type) {
      qb.andWhere('n.type = :type', { type });
    }

    if (isRead !== undefined) {
      qb.andWhere('n.isRead = :isRead', { isRead });
    }

    qb.orderBy('n.createdAt', 'DESC');

    const [items, total] = await qb
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return {
      items,
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string): Promise<Notification> {
    const notification = await this.notificationRepository.findOne({
      where: { id },
      relations: ['sender', 'receiver'],
    });
    if (!notification) {
      throw new NotFoundException('通知不存在');
    }
    return notification;
  }

  async markAsRead(ids: string[], userId: string): Promise<void> {
    await this.notificationRepository.update(
      {
        id: In(ids),
        receiverId: userId,
        isRead: false,
      },
      {
        isRead: true,
        readAt: new Date(),
      },
    );
  }

  async markAllAsRead(userId: string): Promise<void> {
    await this.notificationRepository.update(
      {
        receiverId: userId,
        isRead: false,
      },
      {
        isRead: true,
        readAt: new Date(),
      },
    );
  }

  async getUnreadCount(userId: string): Promise<number> {
    return this.notificationRepository.count({
      where: [
        { receiverId: userId, isRead: false },
        { receiverId: IsNull(), isRead: false },
      ],
    });
  }

  async remove(id: string): Promise<void> {
    const notification = await this.findOne(id);
    await this.notificationRepository.remove(notification);
  }

  async removeExpired(): Promise<number> {
    const result = await this.notificationRepository.delete({
      expiredAt: LessThan(new Date()),
    });
    return result.affected || 0;
  }

  async getStatistics(userId?: string) {
    const qb = this.notificationRepository.createQueryBuilder('n');

    if (userId) {
      qb.where('(n.receiverId = :userId OR n.receiverId IS NULL)', { userId });
    }

    const total = await qb.getCount();

    const unread = await qb
      .clone()
      .andWhere('n.isRead = false')
      .getCount();

    const byType = await this.notificationRepository
      .createQueryBuilder('n')
      .select('n.type', 'type')
      .addSelect('COUNT(*)', 'count')
      .groupBy('n.type')
      .getRawMany();

    return {
      total,
      unread,
      read: total - unread,
      byType,
    };
  }
}
