# 简介

NestAPI 是一个基于 [NestJS](https://nestjs.com/) 框架构建的企业级后端 API 服务，提供了完整的用户认证、权限管理、第三方登录、支付集成等功能模块。

## 功能特性

### 🔐 认证授权
- JWT Token 认证
- RBAC 角色权限控制
- 8 种第三方登录（微信/QQ/微博/企业微信/支付宝/GitHub/Google）

### 💳 支付集成
- 微信支付（扫码/公众号/H5/APP/小程序）
- 支付宝支付（扫码/H5/APP）
- 订单管理、退款处理

### 💬 实时通讯
- WebSocket 实时聊天
- 私聊、群聊、公共房间
- 在线状态、已读状态

### 📧 消息服务
- 短信验证码发送
- 邮件发送（验证码/通知/密码重置）
- 站内通知系统

### 🔒 验证码
- 滑动拼图验证码
- 图形验证码
- 数学运算验证码

### 📁 文件管理
- 文件上传/下载
- 图片处理
- 文件元数据管理

### 📊 数据导出
- Excel 导出（支持样式）
- CSV 导出（UTF-8 BOM）
- JSON 导出
- Excel 导入解析

### 📝 日志监控
- 操作日志记录
- 登录日志追踪
- API 访问日志
- 在线用户管理

### ⚙️ 系统管理
- 菜单管理（树形结构）
- 部门管理（组织架构）
- 字典管理（数据字典）
- 定时任务（Cron 表达式）
- 系统配置（动态配置）

## 技术栈

| 技术 | 说明 |
|------|------|
| NestJS | Node.js 企业级框架 |
| TypeORM | ORM 框架 |
| MySQL/PostgreSQL/SQLite | 数据库支持 |
| JWT | 认证方案 |
| Socket.io | WebSocket 实时通讯 |
| Swagger | API 文档 |
| ExcelJS | Excel 处理 |
| Nodemailer | 邮件发送 |

## 项目结构

```
src/
├── common/              # 公共模块
│   ├── decorators/      # 自定义装饰器
│   ├── guards/          # 守卫
│   ├── interceptors/    # 拦截器
│   └── logger/          # 日志模块
├── config/              # 配置文件
├── modules/             # 业务模块
│   ├── auth/            # 认证模块
│   ├── users/           # 用户模块
│   ├── roles/           # 角色模块
│   ├── permissions/     # 权限模块
│   ├── oauth/           # 第三方登录
│   ├── payment/         # 支付模块
│   ├── chat/            # 聊天模块
│   ├── captcha/         # 验证码模块
│   ├── sms/             # 短信模块
│   ├── email/           # 邮件模块
│   ├── files/           # 文件模块
│   ├── notifications/   # 通知模块
│   ├── export/          # 导出模块
│   └── ...              # 其他模块
└── main.ts              # 入口文件
```
