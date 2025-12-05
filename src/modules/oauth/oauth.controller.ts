import { Controller, Get, Post, Query, Param, Body, Res, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { Response, Request } from 'express';
import { OAuthService } from './oauth.service';
import { Public } from '../../common/decorators/public.decorator';
import { v4 as uuidv4 } from 'uuid';

@ApiTags('第三方登录')
@Controller('oauth')
export class OAuthController {
  // 存储state用于验证
  private stateMap = new Map<string, { timestamp: number; redirectUrl?: string }>();

  constructor(private readonly oauthService: OAuthService) {
    // 定期清理过期state
    setInterval(() => this.cleanExpiredStates(), 5 * 60 * 1000);
  }

  @Public()
  @Get(':provider/authorize')
  @ApiOperation({ summary: '获取第三方登录授权URL' })
  async getAuthUrl(
    @Param('provider') provider: string,
    @Query('redirect') redirectUrl?: string,
  ) {
    const state = uuidv4();
    this.stateMap.set(state, { timestamp: Date.now(), redirectUrl });

    let authUrl: string;
    switch (provider) {
      case 'wechat':
        authUrl = this.oauthService.getWechatAuthUrl(state);
        break;
      case 'wechat_qr':
        authUrl = this.oauthService.getWechatQRAuthUrl(state);
        break;
      case 'qq':
        authUrl = this.oauthService.getQQAuthUrl(state);
        break;
      case 'weibo':
        authUrl = this.oauthService.getWeiboAuthUrl(state);
        break;
      case 'wework':
        authUrl = this.oauthService.getWeworkAuthUrl(state);
        break;
      case 'alipay':
        authUrl = this.oauthService.getAlipayAuthUrl(state);
        break;
      case 'github':
        authUrl = this.oauthService.getGithubAuthUrl(state);
        break;
      case 'google':
        authUrl = this.oauthService.getGoogleAuthUrl(state);
        break;
      default:
        return { code: 400, message: `不支持的登录方式: ${provider}` };
    }

    return { code: 200, message: '获取成功', data: { authUrl, state } };
  }

  @Public()
  @Get(':provider/callback')
  @ApiOperation({ summary: '第三方登录回调' })
  async callback(
    @Param('provider') provider: string,
    @Query('code') code: string,
    @Query('auth_code') authCode: string, // 支付宝使用auth_code
    @Query('state') state: string,
    @Res() res: Response,
  ) {
    // 验证state
    const stateData = this.stateMap.get(state);
    if (!stateData) {
      return res.json({ code: 400, message: '无效的state参数' });
    }
    this.stateMap.delete(state);

    try {
      let userInfo;
      const actualCode = code || authCode;

      switch (provider) {
        case 'wechat':
        case 'wechat_qr':
          userInfo = await this.oauthService.wechatCallback(actualCode);
          break;
        case 'qq':
          userInfo = await this.oauthService.qqCallback(actualCode);
          break;
        case 'weibo':
          userInfo = await this.oauthService.weiboCallback(actualCode);
          break;
        case 'wework':
          userInfo = await this.oauthService.weworkCallback(actualCode);
          break;
        case 'alipay':
          userInfo = await this.oauthService.alipayCallback(actualCode);
          break;
        case 'github':
          userInfo = await this.oauthService.githubCallback(actualCode);
          break;
        case 'google':
          userInfo = await this.oauthService.googleCallback(actualCode);
          break;
        default:
          return res.json({ code: 400, message: `不支持的登录方式: ${provider}` });
      }

      // 查找是否已绑定用户
      const existingBind = await this.oauthService.findByOpenId(provider, userInfo.openId);

      if (existingBind) {
        // 已绑定，返回用户信息（实际应该生成JWT token）
        return res.json({
          code: 200,
          message: '登录成功',
          data: {
            userId: existingBind.userId,
            provider,
            nickname: userInfo.nickname,
            avatar: userInfo.avatar,
            isNewUser: false,
          },
        });
      } else {
        // 未绑定，返回第三方用户信息，前端可选择注册或绑定
        return res.json({
          code: 200,
          message: '授权成功，请绑定账号',
          data: {
            provider,
            openId: userInfo.openId,
            unionId: userInfo.unionId,
            nickname: userInfo.nickname,
            avatar: userInfo.avatar,
            email: userInfo.email,
            isNewUser: true,
          },
        });
      }
    } catch (error) {
      return res.json({ code: 500, message: `授权失败: ${error.message}` });
    }
  }

  @ApiBearerAuth()
  @Post('bind/:provider')
  @ApiOperation({ summary: '绑定第三方账号' })
  async bind(
    @Param('provider') provider: string,
    @Body() body: { code: string },
    @Req() req: Request,
  ) {
    const user = req['user'];
    if (!user) {
      return { code: 401, message: '请先登录' };
    }

    try {
      let userInfo;
      switch (provider) {
        case 'wechat':
          userInfo = await this.oauthService.wechatCallback(body.code);
          break;
        case 'qq':
          userInfo = await this.oauthService.qqCallback(body.code);
          break;
        case 'github':
          userInfo = await this.oauthService.githubCallback(body.code);
          break;
        default:
          return { code: 400, message: `不支持的绑定方式: ${provider}` };
      }

      await this.oauthService.bindOAuthUser((user as any).id || (user as any).sub, provider, userInfo);
      return { code: 200, message: '绑定成功' };
    } catch (error) {
      return { code: 500, message: `绑定失败: ${error.message}` };
    }
  }

  @ApiBearerAuth()
  @Post('unbind/:provider')
  @ApiOperation({ summary: '解绑第三方账号' })
  async unbind(
    @Param('provider') provider: string,
    @Req() req: Request,
  ) {
    const user = req['user'];
    if (!user) {
      return { code: 401, message: '请先登录' };
    }

    const success = await this.oauthService.unbind((user as any).id || (user as any).sub, provider);
    return { code: 200, message: success ? '解绑成功' : '解绑失败' };
  }

  @ApiBearerAuth()
  @Get('bindings')
  @ApiOperation({ summary: '获取已绑定的第三方账号' })
  async getBindings(@Req() req: Request) {
    const user = req['user'];
    if (!user) {
      return { code: 401, message: '请先登录' };
    }

    const bindings = await this.oauthService.getUserBindings((user as any).id || (user as any).sub);
    return {
      code: 200,
      message: '获取成功',
      data: bindings.map((b) => ({
        provider: b.provider,
        nickname: b.nickname,
        avatar: b.avatar,
        bindTime: b.createdAt,
      })),
    };
  }

  @Public()
  @Get('providers')
  @ApiOperation({ summary: '获取支持的第三方登录方式' })
  async getProviders() {
    return {
      code: 200,
      message: '获取成功',
      data: [
        { id: 'wechat', name: '微信', icon: 'wechat', color: '#07C160' },
        { id: 'wechat_qr', name: '微信扫码', icon: 'wechat', color: '#07C160' },
        { id: 'qq', name: 'QQ', icon: 'qq', color: '#12B7F5' },
        { id: 'weibo', name: '微博', icon: 'weibo', color: '#E6162D' },
        { id: 'wework', name: '企业微信', icon: 'wework', color: '#2BAD13' },
        { id: 'alipay', name: '支付宝', icon: 'alipay', color: '#1677FF' },
        { id: 'github', name: 'GitHub', icon: 'github', color: '#24292E' },
        { id: 'google', name: 'Google', icon: 'google', color: '#4285F4' },
      ],
    };
  }

  private cleanExpiredStates() {
    const now = Date.now();
    const expireTime = 10 * 60 * 1000; // 10分钟过期
    for (const [state, data] of this.stateMap.entries()) {
      if (now - data.timestamp > expireTime) {
        this.stateMap.delete(state);
      }
    }
  }
}
