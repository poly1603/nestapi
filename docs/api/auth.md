# 用户认证

用户登录、注册、Token 管理相关接口。

## 用户注册

注册新用户账号。

```http
POST /auth/register
```

### 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| username | string | 是 | 用户名（3-20位） |
| password | string | 是 | 密码（6-20位） |
| email | string | 否 | 邮箱 |
| phone | string | 否 | 手机号 |

### 请求示例

```json
{
  "username": "testuser",
  "password": "123456",
  "email": "test@example.com"
}
```

### 响应示例

```json
{
  "code": 200,
  "message": "注册成功",
  "data": {
    "id": "uuid-xxx",
    "username": "testuser",
    "email": "test@example.com"
  }
}
```

## 用户登录

使用用户名和密码登录。

```http
POST /auth/login
```

### 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| username | string | 是 | 用户名 |
| password | string | 是 | 密码 |

### 请求示例

```json
{
  "username": "superadmin",
  "password": "admin123"
}
```

### 响应示例

```json
{
  "code": 200,
  "message": "登录成功",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "uuid-xxx",
      "username": "superadmin",
      "roles": ["admin"]
    }
  }
}
```

## 获取当前用户信息

获取已登录用户的详细信息。

```http
GET /auth/profile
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
    "id": "uuid-xxx",
    "username": "superadmin",
    "email": "admin@example.com",
    "avatar": null,
    "roles": [
      {
        "id": "uuid-xxx",
        "name": "admin",
        "description": "管理员"
      }
    ],
    "permissions": ["user:create", "user:read", "user:update", "user:delete"]
  }
}
```

## 刷新 Token

使用 Refresh Token 获取新的 Access Token。

```http
POST /auth/refresh
```

### 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| refreshToken | string | 是 | 刷新令牌 |

### 响应示例

```json
{
  "code": 200,
  "message": "刷新成功",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

## 修改密码

修改当前用户密码。

```http
POST /auth/change-password
```

::: warning 认证
需要携带 Token
:::

### 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| oldPassword | string | 是 | 旧密码 |
| newPassword | string | 是 | 新密码 |

### 响应示例

```json
{
  "code": 200,
  "message": "密码修改成功"
}
```

## 退出登录

退出当前登录状态。

```http
POST /auth/logout
```

::: warning 认证
需要携带 Token
:::

### 响应示例

```json
{
  "code": 200,
  "message": "退出成功"
}
```
