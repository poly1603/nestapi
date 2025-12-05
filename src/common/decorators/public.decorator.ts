import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';

/**
 * 公开接口装饰器
 * 标记接口为公开，不需要认证
 * @example
 * @Public()
 * @Get('public-data')
 * getPublicData() {
 *   return 'This is public';
 * }
 */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
