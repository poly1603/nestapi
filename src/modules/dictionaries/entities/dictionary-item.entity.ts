import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Dictionary } from './dictionary.entity';

/**
 * 字典项实体
 */
@Entity('sys_dictionary_items')
export class DictionaryItem {
  @ApiProperty({ description: '字典项ID' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: '字典项标签' })
  @Column({ length: 50 })
  label: string;

  @ApiProperty({ description: '字典项值' })
  @Column({ length: 100 })
  value: string;

  @ApiProperty({ description: '排序' })
  @Column({ type: 'int', default: 0 })
  sort: number;

  @ApiProperty({ description: '是否启用' })
  @Column({ type: 'boolean', default: true })
  enabled: boolean;

  @ApiProperty({ description: '备注' })
  @Column({ length: 255, nullable: true })
  remark: string;

  @ApiProperty({ description: '创建时间' })
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty({ description: '更新时间' })
  @UpdateDateColumn()
  updatedAt: Date;

  // 关联字典
  @ManyToOne(() => Dictionary, dictionary => dictionary.items)
  @JoinColumn({ name: 'dictionary_id' })
  dictionary: Dictionary;

  @Column()
  dictionaryId: string;
}
