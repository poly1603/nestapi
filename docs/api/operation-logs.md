# 操作日志

用户操作日志记录与查询。

## 获取操作日志

```http
GET /operation-logs
```

::: danger 权限
需要管理员权限
:::

### 查询参数

| 参数 | 类型 | 说明 |
|------|------|------|
| userId | string | 用户 ID |
| module | string | 操作模块 |
| action | string | 操作类型 |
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
        "module": "user",
        "action": "create",
        "description": "创建用户",
        "ip": "127.0.0.1",
        "createdAt": "2024-01-01T00:00:00.000Z"
      }
    ],
    "total": 100
  }
}
```

## 获取操作统计

```http
GET /operation-logs/statistics
```

::: danger 权限
需要管理员权限
:::
