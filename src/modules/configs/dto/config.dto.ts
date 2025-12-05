import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsEnum, IsNumber, IsBoolean } from 'class-validator';
import { ConfigType } from '../entities/config.entity';

export class CreateConfigDto {
  @ApiProperty({ description: '配置键' })
  @IsString()
  key: string;

  @ApiProperty({ description: '配置值' })
  @IsString()
  value: string;

  @ApiPropertyOptional({ description: '配置名称' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ description: '配置描述' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ enum: ConfigType, description: '值类型' })
  @IsOptional()
  @IsEnum(ConfigType)
  type?: ConfigType;

  @ApiPropertyOptional({ description: '分组' })
  @IsOptional()
  @IsString()
  group?: string;

  @ApiPropertyOptional({ description: '排序' })
  @IsOptional()
  @IsNumber()
  sort?: number;

  @ApiPropertyOptional({ description: '是否启用' })
  @IsOptional()
  @IsBoolean()
  isEnabled?: boolean;

  @ApiPropertyOptional({ description: '额外配置' })
  @IsOptional()
  @IsString()
  extra?: string;
}

export class UpdateConfigDto {
  @ApiPropertyOptional({ description: '配置值' })
  @IsOptional()
  @IsString()
  value?: string;

  @ApiPropertyOptional({ description: '配置名称' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ description: '配置描述' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ enum: ConfigType, description: '值类型' })
  @IsOptional()
  @IsEnum(ConfigType)
  type?: ConfigType;

  @ApiPropertyOptional({ description: '分组' })
  @IsOptional()
  @IsString()
  group?: string;

  @ApiPropertyOptional({ description: '排序' })
  @IsOptional()
  @IsNumber()
  sort?: number;

  @ApiPropertyOptional({ description: '是否启用' })
  @IsOptional()
  @IsBoolean()
  isEnabled?: boolean;

  @ApiPropertyOptional({ description: '额外配置' })
  @IsOptional()
  @IsString()
  extra?: string;
}

export class QueryConfigDto {
  @ApiPropertyOptional({ description: '分组' })
  @IsOptional()
  @IsString()
  group?: string;

  @ApiPropertyOptional({ description: '关键词' })
  @IsOptional()
  @IsString()
  keyword?: string;

  @ApiPropertyOptional({ description: '是否启用' })
  @IsOptional()
  isEnabled?: boolean;
}

export class BatchUpdateConfigDto {
  @ApiProperty({ description: '配置列表' })
  configs: { key: string; value: string }[];
}
