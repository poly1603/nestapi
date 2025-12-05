# ===========================================
# LDesign NestJS API - Docker 配置
# ===========================================

# 构建阶段
FROM node:20-alpine AS builder

WORKDIR /app

# 安装 pnpm
RUN npm install -g pnpm

# 复制依赖文件
COPY package.json pnpm-lock.yaml* ./

# 安装依赖
RUN pnpm install --frozen-lockfile

# 复制源代码
COPY . .

# 构建应用
RUN pnpm run build

# 生产阶段
FROM node:20-alpine AS production

WORKDIR /app

# 安装 pnpm
RUN npm install -g pnpm

# 设置环境变量
ENV NODE_ENV=production

# 复制依赖文件
COPY package.json pnpm-lock.yaml* ./

# 仅安装生产依赖
RUN pnpm install --frozen-lockfile --prod

# 复制构建产物
COPY --from=builder /app/dist ./dist

# 创建数据和日志目录
RUN mkdir -p /app/data /app/logs /app/uploads

# 暴露端口
EXPOSE 3000

# 启动应用
CMD ["node", "dist/main.js"]
