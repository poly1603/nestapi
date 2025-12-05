import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { CaptchaService } from './captcha.service';
import { Public } from '../../common/decorators/public.decorator';

@ApiTags('验证码')
@Controller('captcha')
export class CaptchaController {
  constructor(private readonly captchaService: CaptchaService) { }

  @Public()
  @Get('slider')
  @ApiOperation({ summary: '获取滑动拼图验证码' })
  @ApiResponse({ status: 200, description: '返回验证码图片和token' })
  async getSliderCaptcha() {
    const captcha = await this.captchaService.generateSliderCaptcha();
    return {
      code: 200,
      message: '获取成功',
      data: captcha,
    };
  }

  @Public()
  @Post('slider/verify')
  @ApiOperation({ summary: '验证滑动拼图验证码' })
  @ApiResponse({ status: 200, description: '验证结果' })
  verifySliderCaptcha(
    @Body() body: { token: string; x: number },
  ) {
    const result = this.captchaService.verifySliderCaptcha(body.token, body.x);
    return {
      code: result.success ? 200 : 400,
      message: result.message,
      data: { success: result.success },
    };
  }

  @Public()
  @Get('text')
  @ApiOperation({ summary: '获取图形验证码' })
  @ApiResponse({ status: 200, description: '返回SVG验证码和token' })
  getTextCaptcha() {
    const captcha = this.captchaService.generateTextCaptcha();
    return {
      code: 200,
      message: '获取成功',
      data: captcha,
    };
  }

  @Public()
  @Get('math')
  @ApiOperation({ summary: '获取数学运算验证码' })
  @ApiResponse({ status: 200, description: '返回SVG验证码和token' })
  getMathCaptcha() {
    const captcha = this.captchaService.generateMathCaptcha();
    return {
      code: 200,
      message: '获取成功',
      data: captcha,
    };
  }

  @Public()
  @Post('text/verify')
  @ApiOperation({ summary: '验证图形/数学验证码' })
  @ApiResponse({ status: 200, description: '验证结果' })
  verifyTextCaptcha(
    @Body() body: { token: string; code: string },
  ) {
    const result = this.captchaService.verifyTextCaptcha(body.token, body.code);
    return {
      code: result.success ? 200 : 400,
      message: result.message,
      data: { success: result.success },
    };
  }
}
