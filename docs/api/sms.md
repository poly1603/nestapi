# 短信服务

短信验证码发送与验证服务。

## 发送验证码

发送短信验证码到指定手机号。

```http
POST /sms/send-code
```

### 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| phone | string | 是 | 手机号 |
| type | string | 是 | 验证码类型：login/register/reset/bindPhone |

### 请求示例

```json
{
  "phone": "13800138000",
  "type": "login"
}
```

### 响应示例

```json
{
  "code": 200,
  "message": "发送成功",
  "data": {
    "expireIn": 300
  }
}
```

### 发送限制

- 同一手机号 60 秒内只能发送一次
- 验证码有效期 5 分钟
- 每个验证码最多验证 5 次

## 验证验证码

```http
POST /sms/verify-code
```

### 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| phone | string | 是 | 手机号 |
| code | string | 是 | 验证码 |
| type | string | 是 | 验证码类型 |

### 请求示例

```json
{
  "phone": "13800138000",
  "code": "123456",
  "type": "login"
}
```

### 响应示例

```json
{
  "code": 200,
  "message": "验证成功",
  "data": {
    "success": true
  }
}
```

## 发送自定义短信

发送自定义内容的短信。

```http
POST /sms/send
```

::: danger 权限
需要管理员权限
:::

### 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| phone | string | 是 | 手机号 |
| content | string | 是 | 短信内容 |
| templateId | string | 否 | 模板 ID |
| templateParams | object | 否 | 模板参数 |

### 响应示例

```json
{
  "code": 200,
  "message": "发送成功"
}
```

## 批量发送短信

```http
POST /sms/send-batch
```

::: danger 权限
需要管理员权限
:::

### 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| phones | string[] | 是 | 手机号列表 |
| content | string | 是 | 短信内容 |

### 请求示例

```json
{
  "phones": ["13800138000", "13800138001"],
  "content": "您的订单已发货，请注意查收。"
}
```

## 获取发送记录

```http
GET /sms/records
```

::: danger 权限
需要管理员权限
:::

### 查询参数

| 参数 | 类型 | 说明 |
|------|------|------|
| phone | string | 手机号筛选 |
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
        "phone": "13800138000",
        "type": "login",
        "content": "您的验证码是：123456",
        "status": "sent",
        "createdAt": "2024-01-01T12:00:00.000Z"
      }
    ],
    "total": 1
  }
}
```

## 获取发送统计

```http
GET /sms/statistics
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
    "today": 100,
    "week": 500,
    "month": 2000,
    "total": 10000,
    "successRate": "98.5%"
  }
}
```

## 前端集成示例

### 发送验证码组件

```vue
<template>
  <div class="sms-input">
    <input v-model="phone" placeholder="请输入手机号" />
    <button 
      :disabled="countdown > 0" 
      @click="sendCode"
    >
      {{ countdown > 0 ? `${countdown}s 后重发` : '获取验证码' }}
    </button>
    <input v-model="code" placeholder="请输入验证码" />
  </div>
</template>

<script setup>
import { ref } from 'vue'

const phone = ref('')
const code = ref('')
const countdown = ref(0)

const sendCode = async () => {
  if (!/^1[3-9]\d{9}$/.test(phone.value)) {
    alert('请输入正确的手机号')
    return
  }
  
  const res = await fetch('/api/v1/sms/send-code', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      phone: phone.value,
      type: 'login'
    })
  })
  
  const data = await res.json()
  if (data.code === 200) {
    // 开始倒计时
    countdown.value = 60
    const timer = setInterval(() => {
      countdown.value--
      if (countdown.value <= 0) {
        clearInterval(timer)
      }
    }, 1000)
  } else {
    alert(data.message)
  }
}
</script>
```
