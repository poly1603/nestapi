# 通知管理

站内通知系统。

## 获取通知列表

```http
GET /notifications
```

::: warning 认证
需要携带 Token
:::

### 查询参数

| 参数 | 类型 | 说明 |
|------|------|------|
| type | string | 通知类型筛选 |
| isRead | boolean | 已读状态筛选 |
| page | number | 页码 |
| pageSize | number | 每页数量 |

### 响应示例

```json
{
  "code": 200,
  "message": "获取成功",
  "data": {
    "list": [
      {
        "id": "uuid-xxx",
        "title": "系统通知",
        "content": "您的订单已发货",
        "type": "system",
        "priority": "normal",
        "isRead": false,
        "createdAt": "2024-01-01T12:00:00.000Z"
      }
    ],
    "total": 1,
    "unreadCount": 1
  }
}
```

## 创建通知

```http
POST /notifications
```

::: danger 权限
需要管理员权限
:::

### 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| userId | string | 是 | 接收用户 ID |
| title | string | 是 | 通知标题 |
| content | string | 是 | 通知内容 |
| type | string | 否 | 类型：system/order/message |
| priority | string | 否 | 优先级：low/normal/high/urgent |
| link | string | 否 | 跳转链接 |
| expiredAt | string | 否 | 过期时间 |

## 广播通知

发送通知给所有用户。

```http
POST /notifications/broadcast
```

::: danger 权限
需要管理员权限
:::

### 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| title | string | 是 | 通知标题 |
| content | string | 是 | 通知内容 |

## 标记已读

```http
POST /notifications/:id/read
```

::: warning 认证
需要携带 Token
:::

## 标记全部已读

```http
POST /notifications/read-all
```

::: warning 认证
需要携带 Token
:::

## 删除通知

```http
DELETE /notifications/:id
```

::: warning 认证
需要携带 Token
:::

## 获取未读数量

```http
GET /notifications/unread-count
```

::: warning 认证
需要携带 Token
:::

### 响应示例

```json
{
  "code": 200,
  "message": "获取成功",
  "data": {
    "count": 5
  }
}
```
