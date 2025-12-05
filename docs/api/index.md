# API 参考

## 基础信息

- **基础 URL**: `http://localhost:3003/api/v1`
- **认证方式**: Bearer Token (JWT)
- **响应格式**: JSON

## 通用响应格式

```json
{
  "code": 200,
  "message": "操作成功",
  "data": { ... }
}
```

## 认证请求

大部分接口需要在请求头中携带 Token：

```http
Authorization: Bearer <your_jwt_token>
```

## 模块列表

### 认证模块
| 模块 | 说明 | 文档 |
|------|------|------|
| Auth | 用户登录、注册、Token 管理 | [查看](/api/auth) |
| Users | 用户 CRUD、个人信息管理 | [查看](/api/users) |
| Roles | 角色管理、权限分配 | [查看](/api/roles) |
| Permissions | 权限定义与管理 | [查看](/api/permissions) |

### 第三方登录
| 模块 | 说明 | 文档 |
|------|------|------|
| OAuth | 微信/QQ/微博/企业微信/支付宝/GitHub/Google 登录 | [查看](/api/oauth) |

### 支付模块
| 模块 | 说明 | 文档 |
|------|------|------|
| Payment | 微信支付、支付宝支付、订单管理、退款 | [查看](/api/payment) |

### 系统模块
| 模块 | 说明 | 文档 |
|------|------|------|
| Menus | 菜单管理（树形结构） | [查看](/api/menus) |
| Departments | 部门/组织架构管理 | [查看](/api/departments) |
| Dictionaries | 数据字典管理 | [查看](/api/dictionaries) |
| Configs | 系统配置管理 | [查看](/api/configs) |
| Tasks | 定时任务管理 | [查看](/api/tasks) |

### 功能模块
| 模块 | 说明 | 文档 |
|------|------|------|
| Files | 文件上传/下载 | [查看](/api/files) |
| Notifications | 站内通知 | [查看](/api/notifications) |
| Captcha | 验证码（滑动/图形/数学） | [查看](/api/captcha) |
| SMS | 短信发送服务 | [查看](/api/sms) |
| Email | 邮件发送服务 | [查看](/api/email) |
| Chat | 实时聊天（WebSocket） | [查看](/api/chat) |
| Export | 数据导出（Excel/CSV/JSON） | [查看](/api/export) |

### 日志模块
| 模块 | 说明 | 文档 |
|------|------|------|
| OperationLogs | 操作日志 | [查看](/api/operation-logs) |
| LoginLogs | 登录日志 | [查看](/api/login-logs) |
| ApiLogs | API 访问日志 | [查看](/api/api-logs) |
| OnlineUsers | 在线用户管理 | [查看](/api/online-users) |

## 错误码

| 错误码 | 说明 |
|--------|------|
| 200 | 成功 |
| 400 | 请求参数错误 |
| 401 | 未认证/Token 过期 |
| 403 | 无权限 |
| 404 | 资源不存在 |
| 500 | 服务器内部错误 |
