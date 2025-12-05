# 系统配置

动态系统配置管理。

## 获取配置列表

```http
GET /configs
```

::: danger 权限
需要管理员权限
:::

### 查询参数

| 参数 | 类型 | 说明 |
|------|------|------|
| group | string | 配置分组筛选 |

### 响应示例

```json
{
  "code": 200,
  "message": "获取成功",
  "data": [
    {
      "id": "uuid-xxx",
      "key": "site_name",
      "value": "我的网站",
      "group": "basic",
      "description": "网站名称",
      "type": "string"
    }
  ]
}
```

## 获取单个配置

```http
GET /configs/:key
```

## 创建配置

```http
POST /configs
```

::: danger 权限
需要管理员权限
:::

### 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| key | string | 是 | 配置键 |
| value | string | 是 | 配置值 |
| group | string | 否 | 分组 |
| description | string | 否 | 描述 |
| type | string | 否 | 类型：string/number/boolean/json |

## 更新配置

```http
PUT /configs/:key
```

::: danger 权限
需要管理员权限
:::

## 批量更新配置

```http
PUT /configs/batch
```

::: danger 权限
需要管理员权限
:::

### 请求示例

```json
{
  "configs": [
    { "key": "site_name", "value": "新网站名称" },
    { "key": "site_logo", "value": "/logo.png" }
  ]
}
```

## 删除配置

```http
DELETE /configs/:key
```

::: danger 权限
需要管理员权限
:::

## 按分组获取配置

```http
GET /configs/group/:group
```

### 响应示例

```json
{
  "code": 200,
  "message": "获取成功",
  "data": {
    "site_name": "我的网站",
    "site_logo": "/logo.png",
    "site_description": "网站描述"
  }
}
```
