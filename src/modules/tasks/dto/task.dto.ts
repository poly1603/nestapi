import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsEnum } from 'class-validator';
import { TaskStatus } from '../entities/task.entity';

export class CreateTaskDto {
  @ApiProperty({ description: '任务名称' })
  @IsString()
  name: string;

  @ApiProperty({ description: '任务标识' })
  @IsString()
  key: string;

  @ApiPropertyOptional({ description: '任务描述' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'Cron表达式', example: '0 0 * * *' })
  @IsString()
  cron: string;

  @ApiProperty({ description: '执行的服务方法', example: 'LoginLogsService.cleanOldLogs' })
  @IsString()
  serviceMethod: string;

  @ApiPropertyOptional({ description: '任务参数(JSON)' })
  @IsOptional()
  @IsString()
  params?: string;

  @ApiPropertyOptional({ enum: TaskStatus, description: '状态' })
  @IsOptional()
  @IsEnum(TaskStatus)
  status?: TaskStatus;
}

export class UpdateTaskDto {
  @ApiPropertyOptional({ description: '任务名称' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ description: '任务描述' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: 'Cron表达式' })
  @IsOptional()
  @IsString()
  cron?: string;

  @ApiPropertyOptional({ description: '执行的服务方法' })
  @IsOptional()
  @IsString()
  serviceMethod?: string;

  @ApiPropertyOptional({ description: '任务参数(JSON)' })
  @IsOptional()
  @IsString()
  params?: string;

  @ApiPropertyOptional({ enum: TaskStatus, description: '状态' })
  @IsOptional()
  @IsEnum(TaskStatus)
  status?: TaskStatus;
}

export class QueryTaskDto {
  @ApiPropertyOptional({ description: '页码', default: 1 })
  @IsOptional()
  page?: number;

  @ApiPropertyOptional({ description: '每页数量', default: 20 })
  @IsOptional()
  limit?: number;

  @ApiPropertyOptional({ description: '关键词' })
  @IsOptional()
  @IsString()
  keyword?: string;

  @ApiPropertyOptional({ enum: TaskStatus, description: '状态' })
  @IsOptional()
  @IsEnum(TaskStatus)
  status?: TaskStatus;
}

export class QueryTaskLogDto {
  @ApiPropertyOptional({ description: '页码', default: 1 })
  @IsOptional()
  page?: number;

  @ApiPropertyOptional({ description: '每页数量', default: 20 })
  @IsOptional()
  limit?: number;

  @ApiPropertyOptional({ description: '任务ID' })
  @IsOptional()
  @IsString()
  taskId?: string;
}
