# 快速开始

## 环境要求

- Node.js >= 18.0.0
- pnpm >= 8.0.0
- MySQL 8.0+ / PostgreSQL 14+ / SQLite 3

## 安装

```bash
# 克隆项目
git clone https://github.com/ldesign/nestapi.git
cd nestapi

# 安装依赖
pnpm install

# 复制环境变量配置
cp .env.example .env.local
```

## 配置数据库

编辑 `.env.local` 文件：

::: code-group

```env [MySQL]
DB_TYPE=mysql
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USERNAME=root
MYSQL_PASSWORD=your_password
MYSQL_DATABASE=ldesign
```

```env [PostgreSQL]
DB_TYPE=postgres
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_USERNAME=postgres
POSTGRES_PASSWORD=your_password
POSTGRES_DATABASE=ldesign
```

```env [SQLite]
DB_TYPE=sqlite
SQLITE_DATABASE=./data/ldesign.sqlite
```

:::

## 启动服务

```bash
# 开发模式
pnpm run dev

# 生产构建
pnpm run build
pnpm run start:prod
```

服务启动后访问：

- API 地址：`http://localhost:3003/api/v1`
- Swagger 文档：`http://localhost:3003/docs`
- 健康检查：`http://localhost:3003/api/v1/system/health`

## 初始化数据

首次启动会自动创建数据库表结构。可以运行种子脚本初始化管理员账号：

```bash
pnpm run seed
```

默认管理员账号：
- 用户名：`superadmin`
- 密码：`admin123`

## 测试 API

```bash
# 健康检查
curl http://localhost:3003/api/v1/system/health

# 用户登录
curl -X POST http://localhost:3003/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "superadmin", "password": "admin123"}'
```

## 下一步

- 阅读 [环境配置](./configuration) 了解完整配置项
- 查看 [API 参考](/api/) 了解所有接口
- 访问 Swagger 文档进行在线调试
