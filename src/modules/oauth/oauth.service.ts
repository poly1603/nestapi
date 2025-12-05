import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { OAuthUser } from './entities/oauth-user.entity';

// OAuth配置接口
export interface OAuthConfig {
  appId: string;
  appSecret: string;
  redirectUri?: string;
}

// 第三方用户信息接口
export interface OAuthUserInfo {
  openId: string;
  unionId?: string;
  nickname?: string;
  avatar?: string;
  gender?: string;
  email?: string;
  phone?: string;
  accessToken?: string;
  refreshToken?: string;
  expiresIn?: number;
  rawData?: any;
}

@Injectable()
export class OAuthService {
  private readonly logger = new Logger(OAuthService.name);

  constructor(
    @InjectRepository(OAuthUser)
    private oauthUserRepository: Repository<OAuthUser>,
    private configService: ConfigService,
  ) { }

  /**
   * 获取微信授权URL
   */
  getWechatAuthUrl(state: string, scope: string = 'snsapi_userinfo'): string {
    const config = this.getConfig('wechat');
    const redirectUri = encodeURIComponent(config.redirectUri || '');
    return `https://open.weixin.qq.com/connect/oauth2/authorize?appid=${config.appId}&redirect_uri=${redirectUri}&response_type=code&scope=${scope}&state=${state}#wechat_redirect`;
  }

  /**
   * 获取微信开放平台授权URL（扫码登录）
   */
  getWechatQRAuthUrl(state: string): string {
    const config = this.getConfig('wechat_open');
    const redirectUri = encodeURIComponent(config.redirectUri || '');
    return `https://open.weixin.qq.com/connect/qrconnect?appid=${config.appId}&redirect_uri=${redirectUri}&response_type=code&scope=snsapi_login&state=${state}#wechat_redirect`;
  }

  /**
   * 微信登录回调处理
   */
  async wechatCallback(code: string): Promise<OAuthUserInfo> {
    const config = this.getConfig('wechat');

    // 获取access_token
    const tokenUrl = `https://api.weixin.qq.com/sns/oauth2/access_token?appid=${config.appId}&secret=${config.appSecret}&code=${code}&grant_type=authorization_code`;
    const tokenRes = await this.httpGet(tokenUrl);

    if (tokenRes.errcode) {
      throw new BadRequestException(`微信授权失败: ${tokenRes.errmsg}`);
    }

    // 获取用户信息
    const userUrl = `https://api.weixin.qq.com/sns/userinfo?access_token=${tokenRes.access_token}&openid=${tokenRes.openid}&lang=zh_CN`;
    const userRes = await this.httpGet(userUrl);

    return {
      openId: tokenRes.openid,
      unionId: tokenRes.unionid,
      nickname: userRes.nickname,
      avatar: userRes.headimgurl,
      gender: userRes.sex === 1 ? 'male' : userRes.sex === 2 ? 'female' : 'unknown',
      accessToken: tokenRes.access_token,
      refreshToken: tokenRes.refresh_token,
      expiresIn: tokenRes.expires_in,
      rawData: userRes,
    };
  }

  /**
   * 获取QQ授权URL
   */
  getQQAuthUrl(state: string): string {
    const config = this.getConfig('qq');
    const redirectUri = encodeURIComponent(config.redirectUri || '');
    return `https://graph.qq.com/oauth2.0/authorize?response_type=code&client_id=${config.appId}&redirect_uri=${redirectUri}&state=${state}&scope=get_user_info`;
  }

  /**
   * QQ登录回调处理
   */
  async qqCallback(code: string): Promise<OAuthUserInfo> {
    const config = this.getConfig('qq');

    // 获取access_token
    const tokenUrl = `https://graph.qq.com/oauth2.0/token?grant_type=authorization_code&client_id=${config.appId}&client_secret=${config.appSecret}&code=${code}&redirect_uri=${encodeURIComponent(config.redirectUri || '')}`;
    const tokenText = await this.httpGetText(tokenUrl);
    const tokenParams = new URLSearchParams(tokenText);
    const accessToken = tokenParams.get('access_token');

    if (!accessToken) {
      throw new BadRequestException('QQ授权失败');
    }

    // 获取openid
    const openIdUrl = `https://graph.qq.com/oauth2.0/me?access_token=${accessToken}`;
    const openIdText = await this.httpGetText(openIdUrl);
    const openIdMatch = openIdText.match(/"openid":"([^"]+)"/);
    const openId = openIdMatch ? openIdMatch[1] : '';

    // 获取用户信息
    const userUrl = `https://graph.qq.com/user/get_user_info?access_token=${accessToken}&oauth_consumer_key=${config.appId}&openid=${openId}`;
    const userRes = await this.httpGet(userUrl);

    return {
      openId,
      nickname: userRes.nickname,
      avatar: userRes.figureurl_qq_2 || userRes.figureurl_qq_1,
      gender: userRes.gender === '男' ? 'male' : userRes.gender === '女' ? 'female' : 'unknown',
      accessToken,
      rawData: userRes,
    };
  }

  /**
   * 获取微博授权URL
   */
  getWeiboAuthUrl(state: string): string {
    const config = this.getConfig('weibo');
    const redirectUri = encodeURIComponent(config.redirectUri || '');
    return `https://api.weibo.com/oauth2/authorize?client_id=${config.appId}&response_type=code&redirect_uri=${redirectUri}&state=${state}`;
  }

  /**
   * 微博登录回调处理
   */
  async weiboCallback(code: string): Promise<OAuthUserInfo> {
    const config = this.getConfig('weibo');

    // 获取access_token
    const tokenUrl = `https://api.weibo.com/oauth2/access_token`;
    const tokenRes = await this.httpPost(tokenUrl, {
      client_id: config.appId,
      client_secret: config.appSecret,
      grant_type: 'authorization_code',
      code,
      redirect_uri: config.redirectUri,
    });

    // 获取用户信息
    const userUrl = `https://api.weibo.com/2/users/show.json?access_token=${tokenRes.access_token}&uid=${tokenRes.uid}`;
    const userRes = await this.httpGet(userUrl);

    return {
      openId: String(tokenRes.uid),
      nickname: userRes.screen_name,
      avatar: userRes.avatar_large,
      gender: userRes.gender === 'm' ? 'male' : userRes.gender === 'f' ? 'female' : 'unknown',
      accessToken: tokenRes.access_token,
      expiresIn: tokenRes.expires_in,
      rawData: userRes,
    };
  }

  /**
   * 获取企业微信授权URL
   */
  getWeworkAuthUrl(state: string): string {
    const config = this.getConfig('wework');
    const redirectUri = encodeURIComponent(config.redirectUri || '');
    return `https://open.work.weixin.qq.com/wwopen/sso/qrConnect?appid=${config.appId}&agentid=${this.configService.get('WEWORK_AGENT_ID')}&redirect_uri=${redirectUri}&state=${state}`;
  }

  /**
   * 企业微信登录回调处理
   */
  async weworkCallback(code: string): Promise<OAuthUserInfo> {
    const config = this.getConfig('wework');

    // 获取access_token
    const tokenUrl = `https://qyapi.weixin.qq.com/cgi-bin/gettoken?corpid=${config.appId}&corpsecret=${config.appSecret}`;
    const tokenRes = await this.httpGet(tokenUrl);

    // 获取用户信息
    const userUrl = `https://qyapi.weixin.qq.com/cgi-bin/user/getuserinfo?access_token=${tokenRes.access_token}&code=${code}`;
    const userRes = await this.httpGet(userUrl);

    // 获取详细用户信息
    const detailUrl = `https://qyapi.weixin.qq.com/cgi-bin/user/get?access_token=${tokenRes.access_token}&userid=${userRes.UserId}`;
    const detailRes = await this.httpGet(detailUrl);

    return {
      openId: userRes.UserId,
      nickname: detailRes.name,
      avatar: detailRes.avatar,
      gender: detailRes.gender === '1' ? 'male' : detailRes.gender === '2' ? 'female' : 'unknown',
      email: detailRes.email,
      phone: detailRes.mobile,
      accessToken: tokenRes.access_token,
      rawData: detailRes,
    };
  }

  /**
   * 获取支付宝授权URL
   */
  getAlipayAuthUrl(state: string): string {
    const config = this.getConfig('alipay');
    const redirectUri = encodeURIComponent(config.redirectUri || '');
    return `https://openauth.alipay.com/oauth2/publicAppAuthorize.htm?app_id=${config.appId}&scope=auth_user&redirect_uri=${redirectUri}&state=${state}`;
  }

  /**
   * 支付宝登录回调处理（需要集成支付宝SDK）
   */
  async alipayCallback(authCode: string): Promise<OAuthUserInfo> {
    // 注意：实际使用需要集成alipay-sdk
    this.logger.warn('支付宝登录需要集成alipay-sdk，这里返回模拟数据');
    return {
      openId: 'alipay_' + authCode.substring(0, 10),
      nickname: '支付宝用户',
      rawData: { authCode },
    };
  }

  /**
   * 获取GitHub授权URL
   */
  getGithubAuthUrl(state: string): string {
    const config = this.getConfig('github');
    const redirectUri = encodeURIComponent(config.redirectUri || '');
    return `https://github.com/login/oauth/authorize?client_id=${config.appId}&redirect_uri=${redirectUri}&state=${state}&scope=user:email`;
  }

  /**
   * GitHub登录回调处理
   */
  async githubCallback(code: string): Promise<OAuthUserInfo> {
    const config = this.getConfig('github');

    // 获取access_token
    const tokenRes = await this.httpPost('https://github.com/login/oauth/access_token', {
      client_id: config.appId,
      client_secret: config.appSecret,
      code,
    }, { Accept: 'application/json' });

    // 获取用户信息
    const userRes = await this.httpGet('https://api.github.com/user', {
      Authorization: `Bearer ${tokenRes.access_token}`,
    });

    return {
      openId: String(userRes.id),
      nickname: userRes.name || userRes.login,
      avatar: userRes.avatar_url,
      email: userRes.email,
      accessToken: tokenRes.access_token,
      rawData: userRes,
    };
  }

  /**
   * 获取Google授权URL
   */
  getGoogleAuthUrl(state: string): string {
    const config = this.getConfig('google');
    const redirectUri = encodeURIComponent(config.redirectUri || '');
    return `https://accounts.google.com/o/oauth2/v2/auth?client_id=${config.appId}&redirect_uri=${redirectUri}&response_type=code&scope=openid%20email%20profile&state=${state}`;
  }

  /**
   * Google登录回调处理
   */
  async googleCallback(code: string): Promise<OAuthUserInfo> {
    const config = this.getConfig('google');

    // 获取access_token
    const tokenRes = await this.httpPost('https://oauth2.googleapis.com/token', {
      client_id: config.appId,
      client_secret: config.appSecret,
      code,
      grant_type: 'authorization_code',
      redirect_uri: config.redirectUri,
    });

    // 获取用户信息
    const userRes = await this.httpGet('https://www.googleapis.com/oauth2/v2/userinfo', {
      Authorization: `Bearer ${tokenRes.access_token}`,
    });

    return {
      openId: userRes.id,
      nickname: userRes.name,
      avatar: userRes.picture,
      email: userRes.email,
      accessToken: tokenRes.access_token,
      refreshToken: tokenRes.refresh_token,
      expiresIn: tokenRes.expires_in,
      rawData: userRes,
    };
  }

  /**
   * 绑定第三方账号到用户
   */
  async bindOAuthUser(userId: string, provider: string, userInfo: OAuthUserInfo): Promise<OAuthUser> {
    let oauthUser = await this.oauthUserRepository.findOne({
      where: { provider, openId: userInfo.openId },
    });

    if (oauthUser) {
      // 更新已有绑定
      oauthUser.userId = userId;
      oauthUser.nickname = userInfo.nickname || oauthUser.nickname;
      oauthUser.avatar = userInfo.avatar || oauthUser.avatar;
      oauthUser.accessToken = userInfo.accessToken || oauthUser.accessToken;
      oauthUser.refreshToken = userInfo.refreshToken || oauthUser.refreshToken;
      if (userInfo.expiresIn) {
        oauthUser.tokenExpireAt = new Date(Date.now() + userInfo.expiresIn * 1000);
      }
      oauthUser.rawData = JSON.stringify(userInfo.rawData);
    } else {
      // 创建新绑定
      oauthUser = this.oauthUserRepository.create({
        userId,
        provider,
        openId: userInfo.openId,
        unionId: userInfo.unionId,
        nickname: userInfo.nickname,
        avatar: userInfo.avatar,
        gender: userInfo.gender,
        email: userInfo.email,
        phone: userInfo.phone,
        accessToken: userInfo.accessToken,
        refreshToken: userInfo.refreshToken,
        tokenExpireAt: userInfo.expiresIn ? new Date(Date.now() + userInfo.expiresIn * 1000) : undefined,
        rawData: JSON.stringify(userInfo.rawData),
      });
    }

    return this.oauthUserRepository.save(oauthUser);
  }

  /**
   * 根据第三方账号查找绑定用户
   */
  async findByOpenId(provider: string, openId: string): Promise<OAuthUser | null> {
    return this.oauthUserRepository.findOne({
      where: { provider, openId },
    });
  }

  /**
   * 获取用户绑定的所有第三方账号
   */
  async getUserBindings(userId: string): Promise<OAuthUser[]> {
    return this.oauthUserRepository.find({ where: { userId } });
  }

  /**
   * 解绑第三方账号
   */
  async unbind(userId: string, provider: string): Promise<boolean> {
    const result = await this.oauthUserRepository.delete({ userId, provider });
    return (result.affected || 0) > 0;
  }

  // 获取配置
  private getConfig(provider: string): OAuthConfig {
    const prefix = provider.toUpperCase();
    return {
      appId: this.configService.get(`${prefix}_APP_ID`, ''),
      appSecret: this.configService.get(`${prefix}_APP_SECRET`, ''),
      redirectUri: this.configService.get(`${prefix}_REDIRECT_URI`, ''),
    };
  }

  // HTTP GET请求
  private async httpGet(url: string, headers: Record<string, string> = {}): Promise<any> {
    const response = await fetch(url, { headers });
    return response.json();
  }

  // HTTP GET请求返回文本
  private async httpGetText(url: string): Promise<string> {
    const response = await fetch(url);
    return response.text();
  }

  // HTTP POST请求
  private async httpPost(url: string, body: any, headers: Record<string, string> = {}): Promise<any> {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify(body),
    });
    return response.json();
  }
}
