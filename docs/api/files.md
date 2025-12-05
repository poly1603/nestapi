# 文件管理

文件上传、下载、删除等操作。

## 上传文件

```http
POST /files/upload
Content-Type: multipart/form-data
```

::: warning 认证
需要携带 Token
:::

### 请求参数

| 参数 | 类型 | 说明 |
|------|------|------|
| file | File | 要上传的文件 |

### 响应示例

```json
{
  "code": 200,
  "message": "上传成功",
  "data": {
    "id": "uuid-xxx",
    "filename": "example.jpg",
    "originalName": "原始文件名.jpg",
    "mimetype": "image/jpeg",
    "size": 102400,
    "path": "/uploads/2024/01/example.jpg",
    "url": "http://localhost:3003/uploads/2024/01/example.jpg"
  }
}
```

## 批量上传

```http
POST /files/upload-multiple
Content-Type: multipart/form-data
```

::: warning 认证
需要携带 Token
:::

### 请求参数

| 参数 | 类型 | 说明 |
|------|------|------|
| files | File[] | 文件列表（最多 10 个） |

## 获取文件列表

```http
GET /files
```

::: warning 认证
需要携带 Token
:::

### 查询参数

| 参数 | 类型 | 说明 |
|------|------|------|
| page | number | 页码 |
| pageSize | number | 每页数量 |
| mimetype | string | 文件类型筛选 |

## 获取文件信息

```http
GET /files/:id
```

## 下载文件

```http
GET /files/:id/download
```

## 删除文件

```http
DELETE /files/:id
```

::: warning 认证
需要携带 Token
:::

## 获取文件统计

```http
GET /files/statistics
```

::: danger 权限
需要管理员权限
:::

### 响应示例

```json
{
  "code": 200,
  "message": "获取成功",
  "data": {
    "totalFiles": 1000,
    "totalSize": "1.5 GB",
    "byType": {
      "image": { "count": 500, "size": "800 MB" },
      "document": { "count": 300, "size": "500 MB" },
      "other": { "count": 200, "size": "200 MB" }
    }
  }
}
```

## 前端上传示例

```vue
<template>
  <div class="file-upload">
    <input type="file" @change="handleUpload" />
    <div v-if="uploading">上传中... {{ progress }}%</div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const uploading = ref(false)
const progress = ref(0)

const handleUpload = async (e) => {
  const file = e.target.files[0]
  if (!file) return
  
  uploading.value = true
  
  const formData = new FormData()
  formData.append('file', file)
  
  const xhr = new XMLHttpRequest()
  
  xhr.upload.onprogress = (e) => {
    progress.value = Math.round((e.loaded / e.total) * 100)
  }
  
  xhr.onload = () => {
    uploading.value = false
    const res = JSON.parse(xhr.responseText)
    console.log('上传成功:', res.data)
  }
  
  xhr.open('POST', '/api/v1/files/upload')
  xhr.setRequestHeader('Authorization', `Bearer ${token}`)
  xhr.send(formData)
}
</script>
```
