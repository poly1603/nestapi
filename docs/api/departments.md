# 部门管理

组织架构/部门树形结构管理。

## 获取部门树

```http
GET /departments/tree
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
      "name": "总公司",
      "code": "HQ",
      "sort": 1,
      "children": [
        {
          "id": "uuid-xxx",
          "name": "技术部",
          "code": "TECH",
          "sort": 1
        },
        {
          "id": "uuid-xxx",
          "name": "市场部",
          "code": "MARKET",
          "sort": 2
        }
      ]
    }
  ]
}
```

## 创建部门

```http
POST /departments
```

::: danger 权限
需要管理员权限
:::

### 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| name | string | 是 | 部门名称 |
| code | string | 否 | 部门编码 |
| parentId | string | 否 | 父部门 ID |
| leaderId | string | 否 | 负责人 ID |
| sort | number | 否 | 排序 |

## 更新部门

```http
PUT /departments/:id
```

## 删除部门

```http
DELETE /departments/:id
```

## 获取部门成员

```http
GET /departments/:id/users
```
