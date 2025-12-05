import { DataSource } from 'typeorm';
import * as bcrypt from 'bcryptjs';

export async function initSeed(dataSource: DataSource) {
  const queryRunner = dataSource.createQueryRunner();
  await queryRunner.connect();

  try {
    // 创建超级管理员角色
    const roleResult = await queryRunner.query(`
      INSERT INTO sys_roles (id, name, code, description, status, sort)
      SELECT '00000000-0000-0000-0000-000000000001', '超级管理员', 'super_admin', '系统超级管理员，拥有所有权限', 1, 0
      WHERE NOT EXISTS (SELECT 1 FROM sys_roles WHERE code = 'super_admin')
    `);

    // 创建管理员角色
    await queryRunner.query(`
      INSERT INTO sys_roles (id, name, code, description, status, sort)
      SELECT '00000000-0000-0000-0000-000000000002', '管理员', 'admin', '系统管理员', 1, 1
      WHERE NOT EXISTS (SELECT 1 FROM sys_roles WHERE code = 'admin')
    `);

    // 创建普通用户角色
    await queryRunner.query(`
      INSERT INTO sys_roles (id, name, code, description, status, sort)
      SELECT '00000000-0000-0000-0000-000000000003', '普通用户', 'user', '普通用户', 1, 2
      WHERE NOT EXISTS (SELECT 1 FROM sys_roles WHERE code = 'user')
    `);

    // 创建超级管理员账号
    const hashedPassword = await bcrypt.hash('admin123', 12);
    await queryRunner.query(`
      INSERT INTO sys_users (id, username, password, nickname, status)
      SELECT '00000000-0000-0000-0000-000000000001', 'superadmin', '${hashedPassword}', '超级管理员', 1
      WHERE NOT EXISTS (SELECT 1 FROM sys_users WHERE username = 'superadmin')
    `);

    // 获取关联表的列名
    const tableInfo = await queryRunner.query(`PRAGMA table_info(sys_user_roles)`);
    console.log('sys_user_roles 表结构:', tableInfo);

    // 根据实际列名插入数据
    const columns = tableInfo.map((col: any) => col.name);
    const userCol = columns.find((c: string) => c.toLowerCase().includes('user'));
    const roleCol = columns.find((c: string) => c.toLowerCase().includes('role'));

    if (userCol && roleCol) {
      await queryRunner.query(`
        INSERT INTO sys_user_roles ("${userCol}", "${roleCol}")
        SELECT '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001'
        WHERE NOT EXISTS (
          SELECT 1 FROM sys_user_roles 
          WHERE "${userCol}" = '00000000-0000-0000-0000-000000000001' 
          AND "${roleCol}" = '00000000-0000-0000-0000-000000000001'
        )
      `);
    }

    console.log('✅ 初始化种子数据完成');
    console.log('   超级管理员账号: superadmin / admin123');
  } catch (error) {
    console.error('❌ 初始化种子数据失败:', error);
    throw error;
  } finally {
    await queryRunner.release();
  }
}
