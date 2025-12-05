# 在线用户

在线用户会话管理。

## 获取在线用户列表

```http
GET /online-users
```

::: danger 权限
需要管理员权限
:::

### 响应示例

```json
{
  "code": 200,
  "data": [
    {
      "userId": "uuid",
      "username": "admin",
      "ip": "127.0.0.1",
      "browser": "Chrome 120",
      "os": "Windows 10",
      "loginTime": "2024-01-01T12:00:00.000Z",
      "lastActiveTime": "2024-01-01T12:30:00.000Z"
    }
  ]
}
```

## 获取在线用户数

```http
GET /online-users/count
```

### 响应示例

```json
{
  "code": 200,
  "data": {
    "count": 10
  }
}
```

## 强制下线

踢出指定用户。

```http
POST /online-users/:userId/kick
```

::: danger 权限
需要管理员权限
:::

### 响应示例

```json
{
  "code": 200,
  "message": "用户已下线"
}
```

## 批量强制下线

```http
POST /online-users/kick-batch
```

::: danger 权限
需要管理员权限
:::

### 请求参数

| 参数 | 类型 | 说明 |
|------|------|------|
| userIds | string[] | 用户 ID 列表 |

## 清理不活跃用户

```http
POST /online-users/cleanup
```

::: danger 权限
需要管理员权限
:::

### 请求参数

| 参数 | 类型 | 说明 |
|------|------|------|
| minutes | number | 不活跃时间阈值（分钟） |
