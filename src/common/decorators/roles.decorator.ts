import { SetMetadata } from '@nestjs/common';

export const ROLES_KEY = 'roles';

/**
 * 角色权限装饰器
 * @param roles 允许访问的角色列表
 * @example
 * @Roles('admin', 'manager')
 * @Get('admin-data')
 * getAdminData() {
 *   return 'This is for admin only';
 * }
 */
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);
