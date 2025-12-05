import { Injectable } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import * as svgCaptcha from 'svg-captcha';

interface CaptchaData {
  backgroundImage: string;
  sliderImage: string;
  y: number;
  x: number; // 正确答案，存储用于验证
  token: string;
  createdAt: number;
}

interface TextCaptchaData {
  text: string;
  createdAt: number;
}

@Injectable()
export class CaptchaService {
  // 存储验证码数据（生产环境应使用Redis）
  private captchaStore = new Map<string, CaptchaData>();
  private textCaptchaStore = new Map<string, TextCaptchaData>();

  // 验证码有效期（5分钟）
  private readonly CAPTCHA_EXPIRE = 5 * 60 * 1000;
  // 滑动容差（像素）
  private readonly TOLERANCE = 5;

  constructor() {
    // 定期清理过期验证码
    setInterval(() => this.cleanExpired(), 60 * 1000);
  }

  /**
   * 生成滑动拼图验证码
   */
  async generateSliderCaptcha(): Promise<{
    token: string;
    backgroundImage: string;
    sliderImage: string;
    y: number;
  }> {
    const token = uuidv4();

    // 生成随机位置
    const x = Math.floor(Math.random() * 200) + 50; // 50-250
    const y = Math.floor(Math.random() * 80) + 20;  // 20-100

    // 生成背景图和滑块图（简化版，使用SVG）
    const { backgroundImage, sliderImage } = this.generateSliderImages(x, y);

    // 存储验证数据
    this.captchaStore.set(token, {
      backgroundImage,
      sliderImage,
      y,
      x,
      token,
      createdAt: Date.now(),
    });

    return {
      token,
      backgroundImage,
      sliderImage,
      y,
    };
  }

  /**
   * 验证滑动验证码
   */
  verifySliderCaptcha(token: string, x: number): { success: boolean; message: string } {
    const captcha = this.captchaStore.get(token);

    if (!captcha) {
      return { success: false, message: '验证码不存在或已过期' };
    }

    // 检查是否过期
    if (Date.now() - captcha.createdAt > this.CAPTCHA_EXPIRE) {
      this.captchaStore.delete(token);
      return { success: false, message: '验证码已过期' };
    }

    // 验证位置（允许一定容差）
    const isValid = Math.abs(x - captcha.x) <= this.TOLERANCE;

    // 验证后删除
    this.captchaStore.delete(token);

    if (isValid) {
      return { success: true, message: '验证成功' };
    } else {
      return { success: false, message: '验证失败，请重试' };
    }
  }

  /**
   * 生成图形验证码
   */
  generateTextCaptcha(): { token: string; svg: string } {
    const token = uuidv4();
    const captcha = svgCaptcha.create({
      size: 4,
      noise: 3,
      color: true,
      background: '#f0f0f0',
      width: 120,
      height: 40,
    });

    this.textCaptchaStore.set(token, {
      text: captcha.text.toLowerCase(),
      createdAt: Date.now(),
    });

    return {
      token,
      svg: captcha.data,
    };
  }

  /**
   * 生成数学运算验证码
   */
  generateMathCaptcha(): { token: string; svg: string } {
    const token = uuidv4();
    const captcha = svgCaptcha.createMathExpr({
      noise: 2,
      color: true,
      background: '#f0f0f0',
      width: 120,
      height: 40,
    });

    this.textCaptchaStore.set(token, {
      text: captcha.text,
      createdAt: Date.now(),
    });

    return {
      token,
      svg: captcha.data,
    };
  }

  /**
   * 验证图形/数学验证码
   */
  verifyTextCaptcha(token: string, code: string): { success: boolean; message: string } {
    const captcha = this.textCaptchaStore.get(token);

    if (!captcha) {
      return { success: false, message: '验证码不存在或已过期' };
    }

    if (Date.now() - captcha.createdAt > this.CAPTCHA_EXPIRE) {
      this.textCaptchaStore.delete(token);
      return { success: false, message: '验证码已过期' };
    }

    const isValid = captcha.text === code.toLowerCase();
    this.textCaptchaStore.delete(token);

    if (isValid) {
      return { success: true, message: '验证成功' };
    } else {
      return { success: false, message: '验证码错误' };
    }
  }

  /**
   * 生成滑动验证码图片（SVG简化版）
   */
  private generateSliderImages(x: number, y: number): { backgroundImage: string; sliderImage: string } {
    const width = 300;
    const height = 150;
    const sliderSize = 40;

    // 生成随机颜色背景
    const bgColor = `hsl(${Math.random() * 360}, 60%, 70%)`;
    const patterns = this.generateRandomPatterns();

    // 背景图SVG（带缺口）
    const backgroundSvg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
        <rect width="100%" height="100%" fill="${bgColor}"/>
        ${patterns}
        <rect x="${x}" y="${y}" width="${sliderSize}" height="${sliderSize}" fill="#333" opacity="0.5" rx="4"/>
      </svg>
    `;

    // 滑块图SVG
    const sliderSvg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="${sliderSize}" height="${sliderSize}">
        <rect width="100%" height="100%" fill="${bgColor}" rx="4"/>
        <rect x="2" y="2" width="${sliderSize - 4}" height="${sliderSize - 4}" fill="none" stroke="#fff" stroke-width="2" rx="3"/>
      </svg>
    `;

    return {
      backgroundImage: `data:image/svg+xml;base64,${Buffer.from(backgroundSvg).toString('base64')}`,
      sliderImage: `data:image/svg+xml;base64,${Buffer.from(sliderSvg).toString('base64')}`,
    };
  }

  /**
   * 生成随机图案
   */
  private generateRandomPatterns(): string {
    let patterns = '';
    for (let i = 0; i < 5; i++) {
      const cx = Math.random() * 300;
      const cy = Math.random() * 150;
      const r = Math.random() * 20 + 10;
      const opacity = Math.random() * 0.3 + 0.1;
      patterns += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff" opacity="${opacity}"/>`;
    }
    return patterns;
  }

  /**
   * 清理过期验证码
   */
  private cleanExpired(): void {
    const now = Date.now();

    for (const [token, data] of this.captchaStore) {
      if (now - data.createdAt > this.CAPTCHA_EXPIRE) {
        this.captchaStore.delete(token);
      }
    }

    for (const [token, data] of this.textCaptchaStore) {
      if (now - data.createdAt > this.CAPTCHA_EXPIRE) {
        this.textCaptchaStore.delete(token);
      }
    }
  }
}
