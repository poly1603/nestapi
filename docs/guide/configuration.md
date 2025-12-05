# 环境配置

所有配置项通过 `.env.local` 文件管理。

## 基础配置

```env
# 应用配置
NODE_ENV=development
PORT=3003
API_PREFIX=api
API_VERSION=1

# JWT 配置
JWT_SECRET=your-super-secret-key-change-in-production
JWT_EXPIRES_IN=7d
```

## 数据库配置

### MySQL

```env
DB_TYPE=mysql
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USERNAME=root
MYSQL_PASSWORD=your_password
MYSQL_DATABASE=ldesign
```

### PostgreSQL

```env
DB_TYPE=postgres
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_USERNAME=postgres
POSTGRES_PASSWORD=your_password
POSTGRES_DATABASE=ldesign
```

### SQLite

```env
DB_TYPE=sqlite
SQLITE_DATABASE=./data/ldesign.sqlite
```

## 第三方登录配置

### 微信登录

```env
# 微信公众号
WECHAT_APP_ID=your_app_id
WECHAT_APP_SECRET=your_app_secret
WECHAT_REDIRECT_URI=https://your-domain.com/api/v1/oauth/wechat/callback

# 微信开放平台（扫码登录）
WECHAT_OPEN_APP_ID=your_open_app_id
WECHAT_OPEN_APP_SECRET=your_open_app_secret
WECHAT_OPEN_REDIRECT_URI=https://your-domain.com/api/v1/oauth/wechat_qr/callback
```

### QQ 登录

```env
QQ_APP_ID=your_qq_app_id
QQ_APP_SECRET=your_qq_app_secret
QQ_REDIRECT_URI=https://your-domain.com/api/v1/oauth/qq/callback
```

### 微博登录

```env
WEIBO_APP_ID=your_weibo_app_id
WEIBO_APP_SECRET=your_weibo_app_secret
WEIBO_REDIRECT_URI=https://your-domain.com/api/v1/oauth/weibo/callback
```

### 企业微信

```env
WEWORK_APP_ID=your_corp_id
WEWORK_APP_SECRET=your_agent_secret
WEWORK_AGENT_ID=your_agent_id
WEWORK_REDIRECT_URI=https://your-domain.com/api/v1/oauth/wework/callback
```

### 支付宝登录

```env
ALIPAY_APP_ID=your_alipay_app_id
ALIPAY_PRIVATE_KEY=your_private_key
ALIPAY_PUBLIC_KEY=alipay_public_key
ALIPAY_REDIRECT_URI=https://your-domain.com/api/v1/oauth/alipay/callback
```

### GitHub

```env
GITHUB_APP_ID=your_github_client_id
GITHUB_APP_SECRET=your_github_client_secret
GITHUB_REDIRECT_URI=https://your-domain.com/api/v1/oauth/github/callback
```

### Google

```env
GOOGLE_APP_ID=your_google_client_id
GOOGLE_APP_SECRET=your_google_client_secret
GOOGLE_REDIRECT_URI=https://your-domain.com/api/v1/oauth/google/callback
```

## 支付配置

### 微信支付

```env
WECHAT_MCH_ID=your_merchant_id
WECHAT_API_KEY=your_api_key
WECHAT_CERT_PATH=./certs/wechat/apiclient_cert.pem
WECHAT_KEY_PATH=./certs/wechat/apiclient_key.pem
WECHAT_PAY_NOTIFY_URL=https://your-domain.com/api/v1/payment/notify/wechat
```

### 支付宝支付

```env
ALIPAY_APP_ID=your_alipay_app_id
ALIPAY_PRIVATE_KEY=your_private_key
ALIPAY_PUBLIC_KEY=alipay_public_key
ALIPAY_NOTIFY_URL=https://your-domain.com/api/v1/payment/notify/alipay
ALIPAY_RETURN_URL=https://your-domain.com/payment/success
```

## 短信配置

```env
# 阿里云短信
SMS_PROVIDER=aliyun
ALIYUN_SMS_ACCESS_KEY_ID=your_access_key_id
ALIYUN_SMS_ACCESS_KEY_SECRET=your_access_key_secret
ALIYUN_SMS_SIGN_NAME=your_sign_name
ALIYUN_SMS_TEMPLATE_CODE=your_template_code
```

## 邮件配置

```env
SMTP_HOST=smtp.example.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=your_email@example.com
SMTP_PASS=your_email_password
SMTP_FROM="系统通知 <noreply@example.com>"
```

## 文件上传配置

```env
UPLOAD_DIR=./uploads
UPLOAD_MAX_SIZE=10485760
UPLOAD_ALLOWED_TYPES=image/jpeg,image/png,image/gif,application/pdf
```

## 限流配置

```env
THROTTLE_TTL=60000
THROTTLE_LIMIT=100
```
