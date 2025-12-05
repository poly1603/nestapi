import 'reflect-metadata';
import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';
import * as path from 'path';
import { initSeed } from './init.seed';

// 加载环境变量
dotenv.config({ path: path.join(__dirname, '../../../.env') });

async function runSeeds() {
  const dbType = process.env.DB_TYPE || 'sqlite';

  let dataSourceOptions: any = {
    entities: [path.join(__dirname, '../../modules/**/entities/*.entity{.ts,.js}')],
    synchronize: true,
  };

  switch (dbType) {
    case 'mysql':
      dataSourceOptions = {
        ...dataSourceOptions,
        type: 'mysql',
        host: process.env.MYSQL_HOST || 'localhost',
        port: parseInt(process.env.MYSQL_PORT || '3306', 10),
        username: process.env.MYSQL_USERNAME || 'root',
        password: process.env.MYSQL_PASSWORD || '',
        database: process.env.MYSQL_DATABASE || 'ldesign',
      };
      break;
    case 'postgres':
      dataSourceOptions = {
        ...dataSourceOptions,
        type: 'postgres',
        host: process.env.POSTGRES_HOST || 'localhost',
        port: parseInt(process.env.POSTGRES_PORT || '5432', 10),
        username: process.env.POSTGRES_USERNAME || 'postgres',
        password: process.env.POSTGRES_PASSWORD || '',
        database: process.env.POSTGRES_DATABASE || 'ldesign',
      };
      break;
    case 'sqlite':
    default:
      dataSourceOptions = {
        ...dataSourceOptions,
        type: 'sqljs',
        location: process.env.SQLITE_DATABASE || './data/ldesign.sqlite',
        autoSave: true,
      };
      break;
  }

  const dataSource = new DataSource(dataSourceOptions);

  try {
    await dataSource.initialize();
    console.log('📦 数据库连接成功');

    await initSeed(dataSource);

    await dataSource.destroy();
    console.log('✅ 种子数据执行完成');
  } catch (error) {
    console.error('❌ 执行失败:', error);
    process.exit(1);
  }
}

runSeeds();
