# 邮件服务

邮件发送服务，支持验证码、通知、密码重置等类型邮件。

## 发送邮件

```http
POST /email/send
```

::: danger 权限
需要管理员权限
:::

### 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| to | string | 是 | 收件人邮箱 |
| subject | string | 是 | 邮件主题 |
| content | string | 是 | 邮件内容（支持 HTML） |

### 请求示例

```json
{
  "to": "user@example.com",
  "subject": "欢迎注册",
  "content": "<h1>欢迎</h1><p>感谢您的注册！</p>"
}
```

## 发送通知邮件

```http
POST /email/send-notification
```

::: danger 权限
需要管理员权限
:::

### 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| to | string | 是 | 收件人邮箱 |
| title | string | 是 | 通知标题 |
| content | string | 是 | 通知内容 |

## 批量发送

```http
POST /email/send-batch
```

::: danger 权限
需要管理员权限
:::

### 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| recipients | string[] | 是 | 收件人列表 |
| subject | string | 是 | 邮件主题 |
| content | string | 是 | 邮件内容 |

## 获取发送记录

```http
GET /email/records
```

::: danger 权限
需要管理员权限
:::

## 获取发送统计

```http
GET /email/statistics
```

::: danger 权限
需要管理员权限
:::

## 测试 SMTP 连接

```http
GET /email/test-connection
```

::: danger 权限
需要管理员权限
:::
