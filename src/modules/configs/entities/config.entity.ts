import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum ConfigType {
  STRING = 'string',
  NUMBER = 'number',
  BOOLEAN = 'boolean',
  JSON = 'json',
  TEXT = 'text',
}

@Entity('sys_configs')
export class Config {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 100, unique: true, comment: '配置键' })
  key: string;

  @Column({ type: 'text', comment: '配置值' })
  value: string;

  @Column({ length: 200, nullable: true, comment: '配置名称' })
  name: string;

  @Column({ type: 'text', nullable: true, comment: '配置描述' })
  description: string;

  @Column({
    type: 'varchar',
    length: 20,
    default: ConfigType.STRING,
    comment: '值类型',
  })
  type: ConfigType;

  @Column({ length: 100, nullable: true, comment: '分组' })
  group: string;

  @Column({ default: 0, comment: '排序' })
  sort: number;

  @Column({ default: true, comment: '是否启用' })
  isEnabled: boolean;

  @Column({ default: false, comment: '是否内置（内置配置不可删除）' })
  isBuiltIn: boolean;

  @Column({ type: 'text', nullable: true, comment: '额外配置（如验证规则）' })
  extra: string;

  @CreateDateColumn({ comment: '创建时间' })
  createdAt: Date;

  @UpdateDateColumn({ comment: '更新时间' })
  updatedAt: Date;
}
