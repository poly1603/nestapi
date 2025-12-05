import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsEnum, IsArray, IsUUID, IsDateString } from 'class-validator';
import { NotificationType, NotificationPriority } from '../entities/notification.entity';

export class CreateNotificationDto {
  @ApiProperty({ description: '标题' })
  @IsString()
  title: string;

  @ApiProperty({ description: '内容' })
  @IsString()
  content: string;

  @ApiPropertyOptional({ enum: NotificationType, description: '类型' })
  @IsOptional()
  @IsEnum(NotificationType)
  type?: NotificationType;

  @ApiPropertyOptional({ enum: NotificationPriority, description: '优先级' })
  @IsOptional()
  @IsEnum(NotificationPriority)
  priority?: NotificationPriority;

  @ApiPropertyOptional({ description: '接收用户ID列表，为空表示全员通知' })
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  receiverIds?: string[];

  @ApiPropertyOptional({ description: '跳转链接' })
  @IsOptional()
  @IsString()
  link?: string;

  @ApiPropertyOptional({ description: '额外数据' })
  @IsOptional()
  extra?: Record<string, any>;

  @ApiPropertyOptional({ description: '过期时间' })
  @IsOptional()
  @IsDateString()
  expiredAt?: string;
}

export class QueryNotificationDto {
  @ApiPropertyOptional({ description: '页码', default: 1 })
  @IsOptional()
  page?: number;

  @ApiPropertyOptional({ description: '每页数量', default: 20 })
  @IsOptional()
  limit?: number;

  @ApiPropertyOptional({ enum: NotificationType, description: '类型' })
  @IsOptional()
  @IsEnum(NotificationType)
  type?: NotificationType;

  @ApiPropertyOptional({ description: '是否已读' })
  @IsOptional()
  isRead?: boolean;
}

export class MarkReadDto {
  @ApiProperty({ description: '通知ID列表' })
  @IsArray()
  @IsUUID('4', { each: true })
  ids: string[];
}
