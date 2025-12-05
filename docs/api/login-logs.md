# 登录日志

用户登录记录追踪。

## 获取登录日志

```http
GET /login-logs
```

::: danger 权限
需要管理员权限
:::

### 查询参数

| 参数 | 类型 | 说明 |
|------|------|------|
| userId | string | 用户 ID |
| username | string | 用户名 |
| status | string | 状态：success/failed |
| ip | string | IP 地址 |
| startDate | string | 开始时间 |
| endDate | string | 结束时间 |
| page | number | 页码 |
| pageSize | number | 每页数量 |

### 响应示例

```json
{
  "code": 200,
  "data": {
    "list": [
      {
        "id": "uuid",
        "userId": "user-id",
        "username": "admin",
        "status": "success",
        "ip": "127.0.0.1",
        "location": "北京市",
        "browser": "Chrome 120",
        "os": "Windows 10",
        "userAgent": "Mozilla/5.0...",
        "loginTime": "2024-01-01T12:00:00.000Z"
      }
    ],
    "total": 100
  }
}
```

## 获取登录统计

```http
GET /login-logs/statistics
```

::: danger 权限
需要管理员权限
:::

### 响应示例

```json
{
  "code": 200,
  "data": {
    "today": { "total": 100, "success": 95, "failed": 5 },
    "week": { "total": 500, "success": 480, "failed": 20 },
    "dailyStats": [
      { "date": "2024-01-01", "success": 95, "failed": 5 }
    ]
  }
}
```

## 获取我的登录记录

```http
GET /login-logs/my
```

::: warning 认证
需要携带 Token
:::
