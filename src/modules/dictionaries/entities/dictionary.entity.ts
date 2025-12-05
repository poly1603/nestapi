import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { DictionaryItem } from './dictionary-item.entity';

/**
 * 字典实体
 */
@Entity('sys_dictionaries')
export class Dictionary {
  @ApiProperty({ description: '字典ID' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: '字典名称' })
  @Column({ length: 50 })
  name: string;

  @ApiProperty({ description: '字典编码' })
  @Column({ unique: true, length: 50 })
  code: string;

  @ApiProperty({ description: '字典描述' })
  @Column({ length: 255, nullable: true })
  description: string;

  @ApiProperty({ description: '是否启用' })
  @Column({ type: 'boolean', default: true })
  enabled: boolean;

  @ApiProperty({ description: '创建时间' })
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty({ description: '更新时间' })
  @UpdateDateColumn()
  updatedAt: Date;

  // 关联字典项
  @OneToMany(() => DictionaryItem, item => item.dictionary)
  items: DictionaryItem[];
}
