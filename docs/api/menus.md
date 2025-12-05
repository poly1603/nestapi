# 菜单管理

系统菜单树形结构管理。

## 获取菜单树

```http
GET /menus/tree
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
      "name": "系统管理",
      "path": "/system",
      "icon": "setting",
      "sort": 1,
      "children": [
        {
          "id": "uuid-xxx",
          "name": "用户管理",
          "path": "/system/users",
          "icon": "user",
          "sort": 1
        }
      ]
    }
  ]
}
```

## 创建菜单

```http
POST /menus
```

::: danger 权限
需要管理员权限
:::

### 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| name | string | 是 | 菜单名称 |
| path | string | 否 | 路由路径 |
| icon | string | 否 | 图标 |
| parentId | string | 否 | 父菜单 ID |
| sort | number | 否 | 排序 |
| type | string | 否 | 类型：menu/button |
| permission | string | 否 | 权限标识 |

## 更新菜单

```http
PUT /menus/:id
```

## 删除菜单

```http
DELETE /menus/:id
```

## 获取用户菜单

获取当前用户有权访问的菜单。

```http
GET /menus/user
```

::: warning 认证
需要携带 Token
:::
