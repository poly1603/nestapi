# 角色管理

角色 CRUD 及权限分配。

## 获取角色列表

```http
GET /roles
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
      "name": "admin",
      "description": "管理员",
      "permissions": ["user:create", "user:read", "user:update", "user:delete"],
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

## 创建角色

```http
POST /roles
```

::: danger 权限
需要管理员权限
:::

### 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| name | string | 是 | 角色名称 |
| description | string | 否 | 角色描述 |
| permissionIds | string[] | 否 | 权限 ID 列表 |

## 更新角色

```http
PUT /roles/:id
```

::: danger 权限
需要管理员权限
:::

## 删除角色

```http
DELETE /roles/:id
```

::: danger 权限
需要管理员权限
:::

## 分配权限

```http
POST /roles/:id/permissions
```

::: danger 权限
需要管理员权限
:::

### 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| permissionIds | string[] | 是 | 权限 ID 列表 |
