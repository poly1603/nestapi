# 实时聊天

基于 WebSocket 的实时聊天系统，支持私聊、群聊、在线状态等功能。

## WebSocket 连接

```
ws://localhost:3003/socket.io/?transport=websocket
```

## WebSocket 事件

### 客户端发送事件

| 事件名 | 说明 | 参数 |
|--------|------|------|
| auth | 用户认证 | `{ token: string }` |
| joinRoom | 加入房间 | `{ roomId: string }` |
| leaveRoom | 离开房间 | `{ roomId: string }` |
| sendMessage | 发送消息 | `{ roomId, content, type }` |
| privateMessage | 私聊消息 | `{ receiverId, content, type }` |
| typing | 正在输入 | `{ roomId }` |
| markRead | 标记已读 | `{ messageIds: string[] }` |

### 服务端推送事件

| 事件名 | 说明 | 数据 |
|--------|------|------|
| authenticated | 认证成功 | `{ userId, username }` |
| newMessage | 新消息 | `{ id, content, senderId, ... }` |
| privateMessage | 私聊消息 | `{ id, content, senderId, ... }` |
| userJoined | 用户加入房间 | `{ userId, username, roomId }` |
| userLeft | 用户离开房间 | `{ userId, roomId }` |
| userTyping | 用户正在输入 | `{ userId, roomId }` |
| onlineUsers | 在线用户列表 | `{ users: [...] }` |

## REST API

### 创建聊天室

```http
POST /chat/rooms
```

::: warning 认证
需要携带 Token
:::

#### 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| name | string | 是 | 房间名称 |
| type | string | 是 | 类型：private/group/public |
| members | string[] | 否 | 成员 ID 列表 |
| description | string | 否 | 房间描述 |

### 获取房间列表

```http
GET /chat/rooms
```

### 获取消息历史

```http
GET /chat/rooms/:roomId/messages
```

#### 查询参数

| 参数 | 类型 | 说明 |
|------|------|------|
| before | string | 获取此消息之前的消息 |
| limit | number | 数量限制（默认 50） |

### 获取未读消息数

```http
GET /chat/unread/:userId
```

### 获取在线人数

```http
GET /chat/online/count
```

### 全局广播

```http
POST /chat/broadcast
```

::: danger 权限
需要管理员权限
:::

## 前端集成示例

### Socket.io 客户端

```javascript
import { io } from 'socket.io-client'

const socket = io('http://localhost:3003', {
  transports: ['websocket']
})

// 认证
socket.emit('auth', { token: 'your-jwt-token' })

// 监听认证成功
socket.on('authenticated', (user) => {
  console.log('已登录:', user.username)
})

// 加入房间
socket.emit('joinRoom', { roomId: 'room-1' })

// 发送消息
socket.emit('sendMessage', {
  roomId: 'room-1',
  content: 'Hello!',
  type: 'text'
})

// 接收消息
socket.on('newMessage', (message) => {
  console.log('新消息:', message.content)
})

// 私聊
socket.emit('privateMessage', {
  receiverId: 'user-2',
  content: '私密消息',
  type: 'text'
})

// 监听私聊
socket.on('privateMessage', (message) => {
  console.log('私聊消息:', message.content)
})
```

### Vue 3 聊天组件

```vue
<template>
  <div class="chat-room">
    <div class="messages" ref="messagesRef">
      <div 
        v-for="msg in messages" 
        :key="msg.id"
        :class="['message', { mine: msg.senderId === currentUserId }]"
      >
        <span class="sender">{{ msg.senderName }}</span>
        <span class="content">{{ msg.content }}</span>
        <span class="time">{{ formatTime(msg.createdAt) }}</span>
      </div>
    </div>
    <div class="input-area">
      <input 
        v-model="inputMessage" 
        @keyup.enter="sendMessage"
        @input="handleTyping"
        placeholder="输入消息..."
      />
      <button @click="sendMessage">发送</button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import { io } from 'socket.io-client'

const props = defineProps(['roomId', 'token', 'currentUserId'])

const socket = ref(null)
const messages = ref([])
const inputMessage = ref('')
const messagesRef = ref(null)

onMounted(() => {
  socket.value = io('http://localhost:3003')
  
  // 认证
  socket.value.emit('auth', { token: props.token })
  
  // 加入房间
  socket.value.on('authenticated', () => {
    socket.value.emit('joinRoom', { roomId: props.roomId })
  })
  
  // 接收消息
  socket.value.on('newMessage', (msg) => {
    messages.value.push(msg)
    scrollToBottom()
  })
})

onUnmounted(() => {
  socket.value?.disconnect()
})

const sendMessage = () => {
  if (!inputMessage.value.trim()) return
  
  socket.value.emit('sendMessage', {
    roomId: props.roomId,
    content: inputMessage.value,
    type: 'text'
  })
  
  inputMessage.value = ''
}

const scrollToBottom = () => {
  nextTick(() => {
    messagesRef.value?.scrollTo(0, messagesRef.value.scrollHeight)
  })
}
</script>
```
