# 字典管理

数据字典管理，用于维护系统中的枚举值。

## 获取字典类型列表

```http
GET /dictionaries/types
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
      "code": "gender",
      "name": "性别",
      "description": "用户性别"
    },
    {
      "id": "uuid-xxx",
      "code": "status",
      "name": "状态",
      "description": "通用状态"
    }
  ]
}
```

## 创建字典类型

```http
POST /dictionaries/types
```

::: danger 权限
需要管理员权限
:::

### 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| code | string | 是 | 字典编码 |
| name | string | 是 | 字典名称 |
| description | string | 否 | 描述 |

## 获取字典项

```http
GET /dictionaries/:typeCode/items
```

### 响应示例

```json
{
  "code": 200,
  "message": "获取成功",
  "data": [
    { "value": "male", "label": "男", "sort": 1 },
    { "value": "female", "label": "女", "sort": 2 }
  ]
}
```

## 创建字典项

```http
POST /dictionaries/:typeCode/items
```

::: danger 权限
需要管理员权限
:::

### 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| value | string | 是 | 字典值 |
| label | string | 是 | 显示文本 |
| sort | number | 否 | 排序 |
| extra | object | 否 | 扩展数据 |

## 更新字典项

```http
PUT /dictionaries/items/:id
```

## 删除字典项

```http
DELETE /dictionaries/items/:id
```
