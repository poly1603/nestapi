import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard } from '@nestjs/throttler';

// 配置
import { databaseConfig } from './config/database.config';
import { jwtConfig } from './config/jwt.config';
import { appConfig } from './config/app.config';

// 通用模块
import { LoggerModule } from './common/logger/logger.module';

// 业务模块
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { RolesModule } from './modules/roles/roles.module';
import { PermissionsModule } from './modules/permissions/permissions.module';
import { MenusModule } from './modules/menus/menus.module';
import { DepartmentsModule } from './modules/departments/departments.module';
import { DictionariesModule } from './modules/dictionaries/dictionaries.module';
import { OperationLogsModule } from './modules/operation-logs/operation-logs.module';
import { SystemModule } from './modules/system/system.module';
import { FilesModule } from './modules/files/files.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { LoginLogsModule } from './modules/login-logs/login-logs.module';
import { OnlineUsersModule } from './modules/online-users/online-users.module';
import { ConfigsModule } from './modules/configs/configs.module';
import { TasksModule } from './modules/tasks/tasks.module';
import { CaptchaModule } from './modules/captcha/captcha.module';
import { SmsModule } from './modules/sms/sms.module';
import { EmailModule } from './modules/email/email.module';
import { ChatModule } from './modules/chat/chat.module';
import { ExportModule } from './modules/export/export.module';
import { ApiLogsModule } from './modules/api-logs/api-logs.module';
import { OAuthModule } from './modules/oauth/oauth.module';
import { PaymentModule } from './modules/payment/payment.module';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';

@Module({
  imports: [
    // 配置模块
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
      load: [appConfig, databaseConfig, jwtConfig],
    }),

    // 数据库模块 - 支持多种数据库
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const dbType = configService.get<string>('DB_TYPE', 'sqlite');
        const baseConfig = {
          synchronize: configService.get('NODE_ENV') === 'development',
          logging: configService.get('NODE_ENV') === 'development',
          autoLoadEntities: true,
        };

        switch (dbType) {
          case 'mysql':
            return {
              ...baseConfig,
              type: 'mysql',
              host: configService.get('MYSQL_HOST', 'localhost'),
              port: configService.get('MYSQL_PORT', 3306),
              username: configService.get('MYSQL_USERNAME', 'root'),
              password: configService.get('MYSQL_PASSWORD', ''),
              database: configService.get('MYSQL_DATABASE', 'ldesign'),
              charset: 'utf8mb4',
            };

          case 'postgres':
            return {
              ...baseConfig,
              type: 'postgres',
              host: configService.get('POSTGRES_HOST', 'localhost'),
              port: configService.get('POSTGRES_PORT', 5432),
              username: configService.get('POSTGRES_USERNAME', 'postgres'),
              password: configService.get('POSTGRES_PASSWORD', ''),
              database: configService.get('POSTGRES_DATABASE', 'ldesign'),
            };

          case 'sqlite':
          default:
            return {
              ...baseConfig,
              type: 'sqljs',
              location: configService.get('SQLITE_DATABASE', './data/ldesign.sqlite'),
              autoSave: true,
            };
        }
      },
    }),

    // 限流模块
    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => [
        {
          ttl: configService.get('THROTTLE_TTL', 60000),
          limit: configService.get('THROTTLE_LIMIT', 100),
        },
      ],
    }),

    // 日志模块
    LoggerModule,

    // 静态文件服务（用于上传文件访问）
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'uploads'),
      serveRoot: '/uploads',
    }),

    // 业务模块
    AuthModule,
    UsersModule,
    RolesModule,
    PermissionsModule,
    MenusModule,
    DepartmentsModule,
    DictionariesModule,
    OperationLogsModule,
    SystemModule,
    FilesModule,
    NotificationsModule,
    LoginLogsModule,
    OnlineUsersModule,
    ConfigsModule,
    TasksModule,
    CaptchaModule,
    SmsModule,
    EmailModule,
    ChatModule,
    ExportModule,
    ApiLogsModule,
    OAuthModule,
    PaymentModule,
  ],
  providers: [
    // 全局限流守卫
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule { }
