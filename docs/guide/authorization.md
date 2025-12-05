# 角色权限

系统采用 RBAC (Role-Based Access Control) 权限模型。

## 权限模型

```
用户 (User) 
  ↓ 多对多
角色 (Role)
  ↓ 多对多  
权限 (Permission)
```

## 权限命名规范

权限采用 `模块:操作` 格式：

| 权限 | 说明 |
|------|------|
| `user:create` | 创建用户 |
| `user:read` | 查看用户 |
| `user:update` | 更新用户 |
| `user:delete` | 删除用户 |
| `role:create` | 创建角色 |
| `role:assign` | 分配角色 |

## 内置角色

| 角色 | 说明 | 权限 |
|------|------|------|
| `superadmin` | 超级管理员 | 所有权限 |
| `admin` | 管理员 | 系统管理权限 |
| `user` | 普通用户 | 基础权限 |

## 权限检查

### 后端使用

使用 `@Roles()` 装饰器：

```typescript
import { Roles } from '../decorators/roles.decorator'

@Controller('users')
export class UsersController {
  
  @Roles('admin')  // 需要 admin 角色
  @Post()
  create() {}
  
  @Roles('admin', 'user')  // admin 或 user 都可以
  @Get()
  findAll() {}
}
```

### 前端使用

```vue
<template>
  <!-- 根据权限显示按钮 -->
  <button v-if="hasPermission('user:create')">
    新建用户
  </button>
</template>

<script setup>
import { computed } from 'vue'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()

const hasPermission = (permission) => {
  return userStore.permissions.includes(permission)
}

const hasRole = (role) => {
  return userStore.roles.some(r => r.name === role)
}
</script>
```

## 权限指令

创建 Vue 权限指令：

```javascript
// directives/permission.js
export const permission = {
  mounted(el, binding) {
    const { value } = binding
    const permissions = useUserStore().permissions
    
    if (value && !permissions.includes(value)) {
      el.parentNode?.removeChild(el)
    }
  }
}

// main.js
app.directive('permission', permission)

// 使用
<button v-permission="'user:delete'">删除</button>
```

## 动态菜单

根据用户权限动态生成菜单：

```javascript
// 获取用户菜单
const res = await fetch('/api/v1/menus/user', {
  headers: { Authorization: `Bearer ${token}` }
})

const userMenus = res.data
// 生成路由和菜单
```
