# 第三方登录 (OAuth)

支持微信、QQ、微博、企业微信、支付宝、GitHub、Google 登录。

## 获取支持的登录方式

```http
GET /oauth/providers
```

### 响应示例

```json
{
  "code": 200,
  "message": "获取成功",
  "data": [
    { "id": "wechat", "name": "微信", "icon": "wechat", "color": "#07C160" },
    { "id": "wechat_qr", "name": "微信扫码", "icon": "wechat", "color": "#07C160" },
    { "id": "qq", "name": "QQ", "icon": "qq", "color": "#12B7F5" },
    { "id": "weibo", "name": "微博", "icon": "weibo", "color": "#E6162D" },
    { "id": "wework", "name": "企业微信", "icon": "wework", "color": "#2BAD13" },
    { "id": "alipay", "name": "支付宝", "icon": "alipay", "color": "#1677FF" },
    { "id": "github", "name": "GitHub", "icon": "github", "color": "#24292E" },
    { "id": "google", "name": "Google", "icon": "google", "color": "#4285F4" }
  ]
}
```

## 获取授权 URL

获取第三方登录的授权跳转地址。

```http
GET /oauth/:provider/authorize
```

### 路径参数

| 参数 | 说明 |
|------|------|
| provider | 登录平台：wechat/wechat_qr/qq/weibo/wework/alipay/github/google |

### 查询参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| redirect | string | 否 | 登录成功后的跳转地址 |

### 响应示例

```json
{
  "code": 200,
  "message": "获取成功",
  "data": {
    "authUrl": "https://open.weixin.qq.com/connect/oauth2/authorize?...",
    "state": "uuid-state-xxx"
  }
}
```

### 使用流程

```javascript
// 1. 获取授权 URL
const res = await fetch('/api/v1/oauth/wechat/authorize?redirect=/dashboard')
const { authUrl } = res.data

// 2. 跳转到第三方授权页面
window.location.href = authUrl

// 3. 用户授权后会回调到配置的 redirect_uri
// 回调时会带上 code 和 state 参数
```

## 授权回调

第三方平台授权后的回调接口，通常由第三方平台自动调用。

```http
GET /oauth/:provider/callback
```

### 查询参数

| 参数 | 类型 | 说明 |
|------|------|------|
| code | string | 授权码 |
| auth_code | string | 授权码（支付宝） |
| state | string | 状态标识 |

### 响应示例

**已绑定用户**：

```json
{
  "code": 200,
  "message": "登录成功",
  "data": {
    "userId": "uuid-xxx",
    "provider": "wechat",
    "nickname": "微信用户",
    "avatar": "https://...",
    "isNewUser": false
  }
}
```

**未绑定用户**：

```json
{
  "code": 200,
  "message": "授权成功，请绑定账号",
  "data": {
    "provider": "wechat",
    "openId": "oXXXX",
    "unionId": "uXXXX",
    "nickname": "微信用户",
    "avatar": "https://...",
    "isNewUser": true
  }
}
```

## 绑定第三方账号

将第三方账号绑定到当前登录用户。

```http
POST /oauth/bind/:provider
```

::: warning 认证
需要携带 Token
:::

### 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| code | string | 是 | 第三方授权码 |

### 响应示例

```json
{
  "code": 200,
  "message": "绑定成功"
}
```

## 解绑第三方账号

解除第三方账号绑定。

```http
POST /oauth/unbind/:provider
```

::: warning 认证
需要携带 Token
:::

### 响应示例

```json
{
  "code": 200,
  "message": "解绑成功"
}
```

## 获取已绑定账号

获取当前用户已绑定的所有第三方账号。

```http
GET /oauth/bindings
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
      "provider": "wechat",
      "nickname": "微信用户",
      "avatar": "https://...",
      "bindTime": "2024-01-01T00:00:00.000Z"
    },
    {
      "provider": "github",
      "nickname": "github_user",
      "avatar": "https://...",
      "bindTime": "2024-01-02T00:00:00.000Z"
    }
  ]
}
```

## 前端集成示例

### Vue 3 示例

```vue
<template>
  <div class="oauth-buttons">
    <button 
      v-for="provider in providers" 
      :key="provider.id"
      :style="{ backgroundColor: provider.color }"
      @click="login(provider.id)"
    >
      {{ provider.name }}登录
    </button>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const providers = ref([])

onMounted(async () => {
  const res = await fetch('/api/v1/oauth/providers')
  const data = await res.json()
  providers.value = data.data
})

const login = async (provider) => {
  const res = await fetch(`/api/v1/oauth/${provider}/authorize`)
  const data = await res.json()
  window.location.href = data.data.authUrl
}
</script>
```

### React 示例

```jsx
import { useState, useEffect } from 'react'

function OAuthButtons() {
  const [providers, setProviders] = useState([])

  useEffect(() => {
    fetch('/api/v1/oauth/providers')
      .then(res => res.json())
      .then(data => setProviders(data.data))
  }, [])

  const login = async (provider) => {
    const res = await fetch(`/api/v1/oauth/${provider}/authorize`)
    const data = await res.json()
    window.location.href = data.data.authUrl
  }

  return (
    <div className="oauth-buttons">
      {providers.map(p => (
        <button 
          key={p.id}
          style={{ backgroundColor: p.color }}
          onClick={() => login(p.id)}
        >
          {p.name}登录
        </button>
      ))}
    </div>
  )
}
```
