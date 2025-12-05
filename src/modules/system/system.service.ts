import { Injectable } from '@nestjs/common';
import * as os from 'os';
import * as process from 'process';

@Injectable()
export class SystemService {
  getSystemInfo() {
    return {
      platform: os.platform(),
      arch: os.arch(),
      hostname: os.hostname(),
      release: os.release(),
      totalMemory: this.formatBytes(os.totalmem()),
      freeMemory: this.formatBytes(os.freemem()),
      cpus: os.cpus().length,
      uptime: this.formatUptime(os.uptime()),
      loadAverage: os.loadavg(),
    };
  }

  getProcessInfo() {
    const memoryUsage = process.memoryUsage();
    return {
      nodeVersion: process.version,
      pid: process.pid,
      platform: process.platform,
      uptime: this.formatUptime(process.uptime()),
      memoryUsage: {
        rss: this.formatBytes(memoryUsage.rss),
        heapTotal: this.formatBytes(memoryUsage.heapTotal),
        heapUsed: this.formatBytes(memoryUsage.heapUsed),
        external: this.formatBytes(memoryUsage.external),
      },
      cpuUsage: process.cpuUsage(),
    };
  }

  getEnvironmentInfo() {
    return {
      nodeEnv: process.env.NODE_ENV || 'development',
      port: process.env.APP_PORT || 3000,
      apiPrefix: process.env.API_PREFIX || 'api',
      apiVersion: process.env.API_VERSION || 'v1',
    };
  }

  private formatBytes(bytes: number): string {
    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    let i = 0;
    while (bytes >= 1024 && i < units.length - 1) {
      bytes /= 1024;
      i++;
    }
    return `${bytes.toFixed(2)} ${units[i]}`;
  }

  private formatUptime(seconds: number): string {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);

    const parts = [];
    if (days > 0) parts.push(`${days}天`);
    if (hours > 0) parts.push(`${hours}小时`);
    if (minutes > 0) parts.push(`${minutes}分钟`);
    if (secs > 0 || parts.length === 0) parts.push(`${secs}秒`);

    return parts.join(' ');
  }
}
