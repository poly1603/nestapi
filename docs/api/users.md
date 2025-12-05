# 用户管理

用户 CRUD 操作接口。

## 获取用户列表

```http
GET /users
```

::: danger 权限
需要管理员权限
:::

### 查询参数

| 参数 | 类型 | 说明 |
|------|------|------|
| username | string | 用户名搜索 |
| email | string | 邮箱搜索 |
| status | string | 状态筛选 |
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
        "username": "admin",
        "email": "admin@example.com",
        "avatar": null,
        "status": "active",
        "roles": [{ "id": "xxx", "name": "admin" }],
        "createdAt": "2024-01-01T00:00:00.000Z"
      }
    ],
    "total": 1,
    "page": 1,
    "pageSize": 20
  }
}
```

## 创建用户

```http
POST /users
```

::: danger 权限
需要管理员权限
:::

### 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| username | string | 是 | 用户名 |
| password | string | 是 | 密码 |
| email | string | 否 | 邮箱 |
| phone | string | 否 | 手机号 |
| roleIds | string[] | 否 | 角色 ID 列表 |

## 获取用户详情

```http
GET /users/:id
```

## 更新用户

```http
PUT /users/:id
```

::: danger 权限
需要管理员权限
:::

## 删除用户

```http
DELETE /users/:id
```

::: danger 权限
需要管理员权限
:::

## 重置密码

```http
POST /users/:id/reset-password
```

::: danger 权限
需要管理员权限
:::

### 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| newPassword | string | 是 | 新密码 |

## 分配角色

```http
POST /users/:id/roles
```

::: danger 权限
需要管理员权限
:::

### 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| roleIds | string[] | 是 | 角色 ID 列表 |
