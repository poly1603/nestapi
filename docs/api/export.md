# 数据导出

支持导出 Excel、CSV、JSON 格式数据。

## 导出 Excel

```http
POST /export/excel
```

::: warning 认证
需要携带 Token
:::

### 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| data | array | 是 | 要导出的数据 |
| columns | array | 是 | 列配置 |
| filename | string | 否 | 文件名 |
| sheetName | string | 否 | 工作表名称 |

### 列配置

| 字段 | 类型 | 说明 |
|------|------|------|
| header | string | 列标题 |
| key | string | 数据字段名 |
| width | number | 列宽 |

### 请求示例

```json
{
  "data": [
    { "name": "张三", "age": 25, "email": "zhangsan@example.com" },
    { "name": "李四", "age": 30, "email": "lisi@example.com" }
  ],
  "columns": [
    { "header": "姓名", "key": "name", "width": 15 },
    { "header": "年龄", "key": "age", "width": 10 },
    { "header": "邮箱", "key": "email", "width": 30 }
  ],
  "filename": "用户列表",
  "sheetName": "用户"
}
```

### 响应

返回 Excel 文件流，Content-Type: `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`

## 导出 CSV

```http
POST /export/csv
```

::: warning 认证
需要携带 Token
:::

### 请求参数

与 Excel 导出相同。

### 响应

返回 CSV 文件流（UTF-8 BOM），Content-Type: `text/csv`

## 导出 JSON

```http
POST /export/json
```

::: warning 认证
需要携带 Token
:::

### 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| data | array | 是 | 要导出的数据 |
| filename | string | 否 | 文件名 |

### 响应

返回 JSON 文件流，Content-Type: `application/json`

## 多 Sheet 导出

```http
POST /export/multi-sheet
```

::: warning 认证
需要携带 Token
:::

### 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| sheets | array | 是 | 工作表列表 |
| filename | string | 否 | 文件名 |

### sheets 配置

```json
{
  "sheets": [
    {
      "name": "用户",
      "data": [...],
      "columns": [...]
    },
    {
      "name": "订单",
      "data": [...],
      "columns": [...]
    }
  ],
  "filename": "数据报表"
}
```

## 解析 Excel

解析上传的 Excel 文件。

```http
POST /export/parse-excel
Content-Type: multipart/form-data
```

::: warning 认证
需要携带 Token
:::

### 请求参数

| 参数 | 类型 | 说明 |
|------|------|------|
| file | File | Excel 文件 |

### 响应示例

```json
{
  "code": 200,
  "message": "解析成功",
  "data": [
    { "姓名": "张三", "年龄": 25, "邮箱": "zhangsan@example.com" },
    { "姓名": "李四", "年龄": 30, "邮箱": "lisi@example.com" }
  ]
}
```

## 前端集成示例

### 导出 Excel

```javascript
const exportExcel = async () => {
  const res = await fetch('/api/v1/export/excel', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({
      data: users,
      columns: [
        { header: '姓名', key: 'name', width: 15 },
        { header: '邮箱', key: 'email', width: 30 }
      ],
      filename: '用户列表'
    })
  })
  
  const blob = await res.blob()
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = '用户列表.xlsx'
  a.click()
  URL.revokeObjectURL(url)
}
```

### 导入 Excel

```javascript
const importExcel = async (file) => {
  const formData = new FormData()
  formData.append('file', file)
  
  const res = await fetch('/api/v1/export/parse-excel', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`
    },
    body: formData
  })
  
  const data = await res.json()
  console.log('解析结果:', data.data)
}
```
