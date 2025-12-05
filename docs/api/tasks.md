# 定时任务

Cron 定时任务管理。

## 获取任务列表

```http
GET /tasks
```

::: danger 权限
需要管理员权限
:::

### 响应示例

```json
{
  "code": 200,
  "message": "获取成功",
  "data": [
    {
      "id": "uuid-xxx",
      "name": "清理日志",
      "cron": "0 0 * * *",
      "service": "LogService",
      "method": "cleanOldLogs",
      "params": { "days": 30 },
      "enabled": true,
      "lastRunAt": "2024-01-01T00:00:00.000Z",
      "nextRunAt": "2024-01-02T00:00:00.000Z"
    }
  ]
}
```

## 创建任务

```http
POST /tasks
```

::: danger 权限
需要管理员权限
:::

### 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| name | string | 是 | 任务名称 |
| cron | string | 是 | Cron 表达式 |
| service | string | 是 | 服务类名 |
| method | string | 是 | 方法名 |
| params | object | 否 | 方法参数 |
| enabled | boolean | 否 | 是否启用 |

### Cron 表达式示例

| 表达式 | 说明 |
|--------|------|
| `0 * * * *` | 每小时执行 |
| `0 0 * * *` | 每天 0 点执行 |
| `0 0 * * 1` | 每周一 0 点执行 |
| `0 0 1 * *` | 每月 1 号 0 点执行 |
| `*/5 * * * *` | 每 5 分钟执行 |

## 更新任务

```http
PUT /tasks/:id
```

## 删除任务

```http
DELETE /tasks/:id
```

## 启用/禁用任务

```http
POST /tasks/:id/toggle
```

## 立即执行任务

```http
POST /tasks/:id/run
```

## 获取任务日志

```http
GET /tasks/:id/logs
```

### 响应示例

```json
{
  "code": 200,
  "message": "获取成功",
  "data": [
    {
      "id": "uuid-xxx",
      "taskId": "task-uuid",
      "status": "success",
      "result": "清理了 100 条日志",
      "duration": 1500,
      "executedAt": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```
