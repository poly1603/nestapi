import { SetMetadata } from '@nestjs/common';

export const PERMISSIONS_KEY = 'permissions';

/**
 * 权限装饰器
 * @param permissions 需要的权限列表
 * @example
 * @Permissions('user:read', 'user:write')
 * @Get('users')
 * getUsers() {
 *   return this.usersService.findAll();
 * }
 */
export const Permissions = (...permissions: string[]) => SetMetadata(PERMISSIONS_KEY, permissions);
