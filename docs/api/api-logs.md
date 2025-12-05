# API 访问日志

API 请求监控与性能分析。

## 获取 API 日志

```http
GET /api-logs
```

::: danger 权限
需要管理员权限
:::

### 查询参数

| 参数 | 类型 | 说明 |
|------|------|------|
| path | string | 请求路径 |
| method | string | 请求方法 |
| userId | string | 用户 ID |
| statusCode | number | 响应状态码 |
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
        "method": "POST",
        "path": "/api/v1/auth/login",
        "statusCode": 200,
        "responseTime": 150,
        "ip": "127.0.0.1",
        "userId": "user-id",
        "createdAt": "2024-01-01T12:00:00.000Z"
      }
    ],
    "total": 1000
  }
}
```

## 获取 API 统计

```http
GET /api-logs/statistics
```

::: danger 权限
需要管理员权限
:::

### 查询参数

| 参数 | 类型 | 说明 |
|------|------|------|
| days | number | 统计天数（默认 7） |

### 响应示例

```json
{
  "code": 200,
  "data": {
    "total": 10000,
    "success": 9800,
    "failed": 200,
    "successRate": "98.00%",
    "avgResponseTime": 120,
    "dailyStats": [
      { "date": "2024-01-01", "count": 1000, "avgTime": 115 }
    ],
    "pathStats": [
      { "path": "/api/v1/auth/login", "count": 500, "avgTime": 100 }
    ],
    "statusStats": [
      { "statusCode": 200, "count": 9000 },
      { "statusCode": 401, "count": 150 }
    ]
  }
}
```

## 获取慢接口

```http
GET /api-logs/slow
```

::: danger 权限
需要管理员权限
:::

### 查询参数

| 参数 | 类型 | 说明 |
|------|------|------|
| threshold | number | 响应时间阈值（毫秒，默认 1000） |
| limit | number | 返回数量（默认 20） |

## 获取错误日志

```http
GET /api-logs/errors
```

::: danger 权限
需要管理员权限
:::

## 获取用户活动

```http
GET /api-logs/user-activity
```

::: danger 权限
需要管理员权限
:::

### 查询参数

| 参数 | 类型 | 说明 |
|------|------|------|
| userId | string | 用户 ID |
| days | number | 天数（默认 7） |

## 清理旧日志

```http
POST /api-logs/clean
```

::: danger 权限
需要管理员权限
:::

### 请求参数

| 参数 | 类型 | 说明 |
|------|------|------|
| days | number | 保留天数（默认 30） |
