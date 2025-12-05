import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface OnlineUser {
  userId: string;
  username: string;
  nickname: string;
  ip: string;
  browser: string;
  os: string;
  loginTime: Date;
  lastActiveTime: Date;
  tokenId: string;
}

@Injectable()
export class OnlineUsersService {
  // 使用内存存储在线用户（生产环境建议使用 Redis）
  private onlineUsers: Map<string, OnlineUser> = new Map();

  constructor(private readonly configService: ConfigService) { }

  async addUser(user: OnlineUser): Promise<void> {
    this.onlineUsers.set(user.tokenId, user);
  }

  async removeUser(tokenId: string): Promise<void> {
    this.onlineUsers.delete(tokenId);
  }

  async removeUserByUserId(userId: string): Promise<number> {
    let removed = 0;
    for (const [tokenId, user] of this.onlineUsers.entries()) {
      if (user.userId === userId) {
        this.onlineUsers.delete(tokenId);
        removed++;
      }
    }
    return removed;
  }

  async updateLastActive(tokenId: string): Promise<void> {
    const user = this.onlineUsers.get(tokenId);
    if (user) {
      user.lastActiveTime = new Date();
    }
  }

  async getOnlineUsers(query?: {
    page?: number;
    limit?: number;
    username?: string;
  }) {
    const { page = 1, limit = 20, username } = query || {};

    let users = Array.from(this.onlineUsers.values());

    // 过滤
    if (username) {
      users = users.filter(u =>
        u.username.toLowerCase().includes(username.toLowerCase()) ||
        u.nickname.toLowerCase().includes(username.toLowerCase())
      );
    }

    // 排序（按最后活跃时间）
    users.sort((a, b) => b.lastActiveTime.getTime() - a.lastActiveTime.getTime());

    const total = users.length;
    const startIndex = (page - 1) * limit;
    const items = users.slice(startIndex, startIndex + limit);

    return {
      items,
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / limit),
    };
  }

  async isOnline(userId: string): Promise<boolean> {
    for (const user of this.onlineUsers.values()) {
      if (user.userId === userId) {
        return true;
      }
    }
    return false;
  }

  async getOnlineCount(): Promise<number> {
    return this.onlineUsers.size;
  }

  async getStatistics() {
    const users = Array.from(this.onlineUsers.values());

    // 按浏览器统计
    const byBrowser: Record<string, number> = {};
    // 按操作系统统计
    const byOs: Record<string, number> = {};

    for (const user of users) {
      byBrowser[user.browser] = (byBrowser[user.browser] || 0) + 1;
      byOs[user.os] = (byOs[user.os] || 0) + 1;
    }

    return {
      total: users.length,
      byBrowser: Object.entries(byBrowser).map(([name, count]) => ({ name, count })),
      byOs: Object.entries(byOs).map(([name, count]) => ({ name, count })),
    };
  }

  // 清理超时用户（可由定时任务调用）
  async cleanupInactiveUsers(timeoutMinutes = 30): Promise<number> {
    const timeout = timeoutMinutes * 60 * 1000;
    const now = Date.now();
    let cleaned = 0;

    for (const [tokenId, user] of this.onlineUsers.entries()) {
      if (now - user.lastActiveTime.getTime() > timeout) {
        this.onlineUsers.delete(tokenId);
        cleaned++;
      }
    }

    return cleaned;
  }
}
