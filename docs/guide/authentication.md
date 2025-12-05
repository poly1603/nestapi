# 认证授权

## JWT 认证

系统使用 JWT (JSON Web Token) 进行用户认证。

### 获取 Token

通过登录接口获取 Token：

```javascript
const res = await fetch('/api/v1/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    username: 'admin',
    password: '123456'
  })
})

const { accessToken } = res.data
```

### 携带 Token

在请求头中携带 Token：

```javascript
fetch('/api/v1/users', {
  headers: {
    'Authorization': `Bearer ${accessToken}`
  }
})
```

### Token 刷新

当 Token 即将过期时，使用 Refresh Token 刷新：

```javascript
const res = await fetch('/api/v1/auth/refresh', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    refreshToken: 'your-refresh-token'
  })
})
```

## 公开接口

以下接口无需认证即可访问：

| 接口 | 说明 |
|------|------|
| `POST /auth/login` | 用户登录 |
| `POST /auth/register` | 用户注册 |
| `GET /captcha/*` | 验证码相关 |
| `POST /sms/send-code` | 发送验证码 |
| `POST /sms/verify-code` | 验证验证码 |
| `GET /oauth/providers` | 获取第三方登录方式 |
| `GET /oauth/:provider/authorize` | 获取授权 URL |
| `GET /oauth/:provider/callback` | 授权回调 |
| `GET /system/health` | 健康检查 |
| `GET /payment/channels` | 支付渠道 |

## Axios 拦截器示例

```javascript
import axios from 'axios'

const api = axios.create({
  baseURL: '/api/v1'
})

// 请求拦截器 - 添加 Token
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// 响应拦截器 - 处理 Token 过期
api.interceptors.response.use(
  response => response,
  async error => {
    if (error.response?.status === 401) {
      // Token 过期，尝试刷新
      const refreshToken = localStorage.getItem('refreshToken')
      if (refreshToken) {
        try {
          const res = await axios.post('/api/v1/auth/refresh', { refreshToken })
          localStorage.setItem('token', res.data.accessToken)
          // 重试原请求
          error.config.headers.Authorization = `Bearer ${res.data.accessToken}`
          return axios(error.config)
        } catch {
          // 刷新失败，跳转登录
          window.location.href = '/login'
        }
      }
    }
    return Promise.reject(error)
  }
)

export default api
```
