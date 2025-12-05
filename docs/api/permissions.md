# 权限管理

权限定义与管理。

## 获取权限列表

```http
GET /permissions
```

::: warning 认证
需要携带 Token
:::

### 响应示例

```json
{
  "code": 200,
  "message": "获取成功",
  "data": [
    {
      "id": "uuid-xxx",
      "name": "user:create",
      "description": "创建用户",
      "module": "user",
      "action": "create"
    },
    {
      "id": "uuid-xxx",
      "name": "user:read",
      "description": "查看用户",
      "module": "user",
      "action": "read"
    }
  ]
}
```

## 创建权限

```http
POST /permissions
```

::: danger 权限
需要管理员权限
:::

### 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| name | string | 是 | 权限标识（如 user:create） |
| description | string | 否 | 权限描述 |
| module | string | 否 | 所属模块 |
| action | string | 否 | 操作类型 |

## 更新权限

```http
PUT /permissions/:id
```

::: danger 权限
需要管理员权限
:::

## 删除权限

```http
DELETE /permissions/:id
```

::: danger 权限
需要管理员权限
:::

## 按模块获取权限

```http
GET /permissions/by-module
```

### 响应示例

```json
{
  "code": 200,
  "message": "获取成功",
  "data": {
    "user": [
      { "id": "xxx", "name": "user:create", "description": "创建用户" },
      { "id": "xxx", "name": "user:read", "description": "查看用户" }
    ],
    "role": [
      { "id": "xxx", "name": "role:create", "description": "创建角色" }
    ]
  }
}
```
