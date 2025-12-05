# 支付接口

支持微信支付、支付宝支付，包括扫码支付、公众号支付、H5支付、APP支付、小程序支付。

## 获取支付渠道

```http
GET /payment/channels
```

### 响应示例

```json
{
  "code": 200,
  "message": "获取成功",
  "data": [
    {
      "id": "wechat",
      "name": "微信支付",
      "icon": "wechat-pay",
      "color": "#07C160",
      "payTypes": [
        { "id": "native", "name": "扫码支付", "desc": "生成二维码，用户扫码支付" },
        { "id": "jsapi", "name": "公众号支付", "desc": "微信内H5页面调起支付" },
        { "id": "h5", "name": "H5支付", "desc": "手机浏览器调起微信支付" },
        { "id": "app", "name": "APP支付", "desc": "手机APP内调起微信支付" },
        { "id": "mini", "name": "小程序支付", "desc": "微信小程序内支付" }
      ]
    },
    {
      "id": "alipay",
      "name": "支付宝",
      "icon": "alipay",
      "color": "#1677FF",
      "payTypes": [
        { "id": "native", "name": "扫码支付", "desc": "生成二维码，用户扫码支付" },
        { "id": "jsapi", "name": "手机网站支付", "desc": "手机浏览器调起支付宝" },
        { "id": "h5", "name": "H5支付", "desc": "手机浏览器调起支付宝支付" },
        { "id": "app", "name": "APP支付", "desc": "手机APP内调起支付宝支付" }
      ]
    }
  ]
}
```

## 创建支付订单

```http
POST /payment/create
```

::: warning 认证
需要携带 Token
:::

### 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| channel | string | 是 | 支付渠道：wechat / alipay |
| payType | string | 是 | 支付方式：native / jsapi / h5 / app / mini |
| amount | number | 是 | 金额（元） |
| subject | string | 是 | 商品标题 |
| body | string | 否 | 商品描述 |
| openId | string | 否 | 微信 openId（jsapi 支付需要） |

### 请求示例

```json
{
  "channel": "wechat",
  "payType": "native",
  "amount": 0.01,
  "subject": "测试商品",
  "body": "这是一个测试商品"
}
```

### 响应示例

**扫码支付（Native）**：

```json
{
  "code": 200,
  "message": "创建成功",
  "data": {
    "orderNo": "PAY20240101120000ABCDEF",
    "payData": {
      "code_url": "weixin://wxpay/bizpayurl?pr=xxx"
    }
  }
}
```

**公众号支付（JSAPI）**：

```json
{
  "code": 200,
  "message": "创建成功",
  "data": {
    "orderNo": "PAY20240101120000ABCDEF",
    "payData": {
      "appId": "wx123456",
      "timeStamp": "1704067200",
      "nonceStr": "5K8264ILTKCH16CQ2502SI8ZNMTM67VS",
      "package": "prepay_id=wx20170101120000xxx",
      "signType": "RSA",
      "paySign": "xxx"
    }
  }
}
```

## 查询订单状态

```http
GET /payment/query/:orderNo
```

::: warning 认证
需要携带 Token
:::

### 响应示例

```json
{
  "code": 200,
  "message": "查询成功",
  "data": {
    "id": "uuid-xxx",
    "orderNo": "PAY20240101120000ABCDEF",
    "tradeNo": "4200001234567890",
    "userId": "user-uuid",
    "channel": "wechat",
    "payType": "native",
    "amount": "0.01",
    "subject": "测试商品",
    "status": "paid",
    "paidAt": "2024-01-01T12:01:00.000Z",
    "createdAt": "2024-01-01T12:00:00.000Z"
  }
}
```

### 订单状态说明

| 状态 | 说明 |
|------|------|
| pending | 待支付 |
| paid | 已支付 |
| refunded | 已退款 |
| closed | 已关闭 |

## 关闭订单

关闭未支付的订单。

```http
POST /payment/close/:orderNo
```

::: warning 认证
需要携带 Token
:::

### 响应示例

```json
{
  "code": 200,
  "message": "关闭成功"
}
```

## 申请退款

对已支付订单发起退款。

```http
POST /payment/refund
```

::: danger 权限
需要管理员权限
:::

### 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| orderNo | string | 是 | 订单号 |
| amount | number | 是 | 退款金额（元） |
| reason | string | 是 | 退款原因 |

### 请求示例

```json
{
  "orderNo": "PAY20240101120000ABCDEF",
  "amount": 0.01,
  "reason": "用户申请退款"
}
```

### 响应示例

```json
{
  "code": 200,
  "message": "退款申请成功",
  "data": {
    "refundNo": "REF20240101130000GHIJKL",
    "orderNo": "PAY20240101120000ABCDEF",
    "amount": "0.01",
    "status": "processing"
  }
}
```

## 获取我的订单

```http
GET /payment/orders
```

::: warning 认证
需要携带 Token
:::

### 查询参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| status | string | 否 | 订单状态筛选 |
| page | number | 否 | 页码（默认 1） |
| pageSize | number | 否 | 每页数量（默认 20） |

### 响应示例

```json
{
  "code": 200,
  "message": "获取成功",
  "data": {
    "list": [
      {
        "orderNo": "PAY20240101120000ABCDEF",
        "amount": "0.01",
        "subject": "测试商品",
        "status": "paid",
        "channel": "wechat",
        "createdAt": "2024-01-01T12:00:00.000Z"
      }
    ],
    "total": 1,
    "page": 1,
    "pageSize": 20
  }
}
```

## 支付统计

```http
GET /payment/statistics
```

::: danger 权限
需要管理员权限
:::

### 查询参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| days | number | 否 | 统计天数（默认 7） |

### 响应示例

```json
{
  "code": 200,
  "message": "获取成功",
  "data": {
    "totalOrders": 100,
    "paidOrders": 80,
    "totalAmount": "1000.00",
    "conversionRate": "80.00%",
    "dailyStats": [
      { "date": "2024-01-01", "count": 10, "amount": "100.00" }
    ],
    "channelStats": [
      { "channel": "wechat", "count": 60, "amount": "600.00" },
      { "channel": "alipay", "count": 20, "amount": "200.00" }
    ]
  }
}
```

## 支付回调

### 微信支付回调

```http
POST /payment/notify/wechat
```

> 此接口由微信支付服务器调用，无需手动调用。

### 支付宝回调

```http
POST /payment/notify/alipay
```

> 此接口由支付宝服务器调用，无需手动调用。

## 前端集成示例

### 扫码支付

```javascript
// 1. 创建订单
const res = await fetch('/api/v1/payment/create', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    channel: 'wechat',
    payType: 'native',
    amount: 9.99,
    subject: '会员充值'
  })
})

const { orderNo, payData } = res.data

// 2. 显示二维码
// 使用 qrcode 库生成二维码
import QRCode from 'qrcode'
const qrDataUrl = await QRCode.toDataURL(payData.code_url)

// 3. 轮询订单状态
const checkPayStatus = async () => {
  const res = await fetch(`/api/v1/payment/query/${orderNo}`)
  if (res.data.status === 'paid') {
    // 支付成功
    alert('支付成功！')
  } else {
    // 继续轮询
    setTimeout(checkPayStatus, 2000)
  }
}
checkPayStatus()
```

### 微信 JSAPI 支付

```javascript
// 微信公众号内调起支付
function onBridgeReady(payData) {
  WeixinJSBridge.invoke('getBrandWCPayRequest', payData, function(res) {
    if (res.err_msg === 'get_brand_wcpay_request:ok') {
      // 支付成功
    }
  })
}

// 调用支付
if (typeof WeixinJSBridge === 'undefined') {
  document.addEventListener('WeixinJSBridgeReady', () => onBridgeReady(payData))
} else {
  onBridgeReady(payData)
}
```
