import { NestFactory } from '@nestjs/core';
import { ValidationPipe, VersioningType, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { NestExpressApplication } from '@nestjs/platform-express';
import helmet from 'helmet';
import compression from 'compression';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { WinstonLogger } from './common/logger/winston.logger';

async function bootstrap() {
  // 创建应用实例
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bufferLogs: true,
  });

  // 获取配置服务
  const configService = app.get(ConfigService);
  const logger = new Logger('Bootstrap');

  // 使用自定义 Winston 日志
  const winstonLogger = app.get(WinstonLogger);
  app.useLogger(winstonLogger);

  // 安全中间件
  app.use(helmet());

  // 压缩响应
  app.use(compression());

  // 跨域配置
  const corsOrigin = configService.get<string>('CORS_ORIGIN', '*');
  app.enableCors({
    origin: corsOrigin === '*' ? '*' : corsOrigin.split(','),
    credentials: configService.get<boolean>('CORS_CREDENTIALS', true),
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  });

  // API 前缀
  const apiPrefix = configService.get<string>('API_PREFIX', 'api');
  app.setGlobalPrefix(apiPrefix);

  // API 版本控制
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: configService.get<string>('API_VERSION', '1'),
  });

  // 全局验证管道
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // 过滤掉 DTO 中未定义的属性
      forbidNonWhitelisted: true, // 如果存在非白名单属性则报错
      transform: true, // 自动转换类型
      transformOptions: {
        enableImplicitConversion: true, // 启用隐式类型转换
      },
    }),
  );

  // 全局过滤器
  app.useGlobalFilters(new HttpExceptionFilter(winstonLogger));

  // 全局拦截器
  app.useGlobalInterceptors(
    new LoggingInterceptor(winstonLogger),
    new TransformInterceptor(),
  );

  // Swagger 文档配置
  if (configService.get<boolean>('SWAGGER_ENABLED', true)) {
    const swaggerConfig = new DocumentBuilder()
      .setTitle(configService.get<string>('SWAGGER_TITLE', 'LDesign API'))
      .setDescription(
        configService.get<string>('SWAGGER_DESCRIPTION', 'LDesign 企业级后台管理系统 API 文档'),
      )
      .setVersion(configService.get<string>('SWAGGER_VERSION', '1.0'))
      .addBearerAuth(
        {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          name: 'JWT',
          description: '输入 JWT token',
          in: 'header',
        },
        'JWT-auth',
      )
      .addTag('认证', '用户认证相关接口')
      .addTag('用户', '用户管理相关接口')
      .addTag('角色', '角色管理相关接口')
      .addTag('权限', '权限管理相关接口')
      .addTag('菜单', '菜单管理相关接口')
      .addTag('部门', '部门管理相关接口')
      .addTag('字典', '字典管理相关接口')
      .addTag('日志', '日志管理相关接口')
      .addTag('系统', '系统配置相关接口')
      .build();

    const document = SwaggerModule.createDocument(app, swaggerConfig);
    const swaggerPath = configService.get<string>('SWAGGER_PATH', 'docs');
    SwaggerModule.setup(swaggerPath, app, document, {
      swaggerOptions: {
        persistAuthorization: true,
        docExpansion: 'none',
        filter: true,
        showRequestDuration: true,
      },
    });
    logger.log(`📚 Swagger 文档地址: http://localhost:${configService.get('APP_PORT')}/${swaggerPath}`);
  }

  // 启动应用
  const port = configService.get<number>('APP_PORT', 3000);
  await app.listen(port);

  logger.log(`🚀 应用已启动: http://localhost:${port}`);
  logger.log(`🌍 环境: ${configService.get('NODE_ENV')}`);
  logger.log(`📦 数据库类型: ${configService.get('DB_TYPE')}`);
}

bootstrap();
