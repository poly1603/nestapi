# 验证码

提供滑动拼图验证码、图形验证码、数学运算验证码。

## 获取滑动拼图验证码

生成滑动拼图验证码，返回背景图和滑块图。

```http
GET /captcha/slider
```

### 响应示例

```json
{
  "code": 200,
  "message": "获取成功",
  "data": {
    "token": "uuid-captcha-token",
    "backgroundImage": "data:image/png;base64,...",
    "sliderImage": "data:image/png;base64,...",
    "sliderY": 80
  }
}
```

### 字段说明

| 字段 | 说明 |
|------|------|
| token | 验证码令牌，验证时需要传回 |
| backgroundImage | 背景图（带缺口）Base64 |
| sliderImage | 滑块图 Base64 |
| sliderY | 滑块 Y 轴位置 |

## 验证滑动验证码

```http
POST /captcha/slider/verify
```

### 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| token | string | 是 | 验证码令牌 |
| x | number | 是 | 滑块 X 轴位置 |

### 请求示例

```json
{
  "token": "uuid-captcha-token",
  "x": 150
}
```

### 响应示例

**验证成功**：
```json
{
  "code": 200,
  "message": "验证成功",
  "data": {
    "success": true
  }
}
```

**验证失败**：
```json
{
  "code": 200,
  "message": "验证失败",
  "data": {
    "success": false
  }
}
```

## 获取图形验证码

生成随机字符图形验证码。

```http
GET /captcha/text
```

### 响应示例

```json
{
  "code": 200,
  "message": "获取成功",
  "data": {
    "token": "uuid-captcha-token",
    "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\"...>...</svg>"
  }
}
```

## 获取数学运算验证码

生成数学运算验证码（如：3 + 5 = ?）。

```http
GET /captcha/math
```

### 响应示例

```json
{
  "code": 200,
  "message": "获取成功",
  "data": {
    "token": "uuid-captcha-token",
    "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\"...>3 + 5 = ?</svg>"
  }
}
```

## 验证图形/数学验证码

```http
POST /captcha/text/verify
```

### 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| token | string | 是 | 验证码令牌 |
| code | string | 是 | 用户输入的验证码 |

### 请求示例

```json
{
  "token": "uuid-captcha-token",
  "code": "8"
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

## 前端集成示例

### 滑动验证码组件

```vue
<template>
  <div class="slider-captcha">
    <div class="captcha-bg" :style="{ backgroundImage: `url(${backgroundImage})` }">
      <img 
        class="slider" 
        :src="sliderImage" 
        :style="{ top: sliderY + 'px', left: sliderX + 'px' }"
        @mousedown="startDrag"
      />
    </div>
    <div class="slider-bar">
      <div class="slider-btn" @mousedown="startDrag">
        →
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const token = ref('')
const backgroundImage = ref('')
const sliderImage = ref('')
const sliderY = ref(0)
const sliderX = ref(0)

const loadCaptcha = async () => {
  const res = await fetch('/api/v1/captcha/slider')
  const data = await res.json()
  token.value = data.data.token
  backgroundImage.value = data.data.backgroundImage
  sliderImage.value = data.data.sliderImage
  sliderY.value = data.data.sliderY
}

const verify = async () => {
  const res = await fetch('/api/v1/captcha/slider/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      token: token.value,
      x: sliderX.value
    })
  })
  const data = await res.json()
  if (data.data.success) {
    emit('success')
  } else {
    loadCaptcha() // 重新加载
  }
}

onMounted(loadCaptcha)
</script>
```

### 图形验证码组件

```vue
<template>
  <div class="text-captcha">
    <div v-html="svg" @click="refresh"></div>
    <input v-model="code" placeholder="请输入验证码" />
    <button @click="verify">验证</button>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const token = ref('')
const svg = ref('')
const code = ref('')

const loadCaptcha = async () => {
  const res = await fetch('/api/v1/captcha/text')
  const data = await res.json()
  token.value = data.data.token
  svg.value = data.data.svg
}

const refresh = () => loadCaptcha()

const verify = async () => {
  const res = await fetch('/api/v1/captcha/text/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      token: token.value,
      code: code.value
    })
  })
  const data = await res.json()
  if (data.data.success) {
    emit('success')
  } else {
    loadCaptcha()
    code.value = ''
  }
}

onMounted(loadCaptcha)
</script>
```
