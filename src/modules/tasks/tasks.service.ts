import { Injectable, NotFoundException, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { ModuleRef } from '@nestjs/core';
import { Task, TaskStatus } from './entities/task.entity';
import { TaskLog, TaskLogStatus } from './entities/task-log.entity';
import { CreateTaskDto, UpdateTaskDto, QueryTaskDto, QueryTaskLogDto } from './dto/task.dto';
import * as cron from 'node-cron';

@Injectable()
export class TasksService implements OnModuleInit, OnModuleDestroy {
  private scheduledTasks: Map<string, cron.ScheduledTask> = new Map();

  constructor(
    @InjectRepository(Task)
    private readonly taskRepository: Repository<Task>,
    @InjectRepository(TaskLog)
    private readonly taskLogRepository: Repository<TaskLog>,
    private readonly moduleRef: ModuleRef,
  ) { }

  async onModuleInit() {
    // 启动所有已启用的定时任务
    const tasks = await this.taskRepository.find({
      where: { status: TaskStatus.ENABLED },
    });
    for (const task of tasks) {
      await this.scheduleTask(task);
    }
  }

  onModuleDestroy() {
    // 停止所有定时任务
    for (const [, scheduledTask] of this.scheduledTasks) {
      scheduledTask.stop();
    }
    this.scheduledTasks.clear();
  }

  async create(createDto: CreateTaskDto): Promise<Task> {
    const task = this.taskRepository.create(createDto);
    const saved = await this.taskRepository.save(task);

    if (saved.status === TaskStatus.ENABLED) {
      await this.scheduleTask(saved);
    }

    return saved;
  }

  async findAll(query: QueryTaskDto) {
    const { page = 1, limit = 20, keyword, status } = query;
    const where: any = {};

    if (keyword) {
      where.name = Like(`%${keyword}%`);
    }
    if (status) {
      where.status = status;
    }

    const [items, total] = await this.taskRepository.findAndCount({
      where,
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      items,
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string): Promise<Task> {
    const task = await this.taskRepository.findOne({ where: { id } });
    if (!task) {
      throw new NotFoundException('任务不存在');
    }
    return task;
  }

  async update(id: string, updateDto: UpdateTaskDto): Promise<Task> {
    const task = await this.findOne(id);
    const oldStatus = task.status;

    Object.assign(task, updateDto);
    const saved = await this.taskRepository.save(task);

    // 处理任务调度
    if (updateDto.status === TaskStatus.ENABLED && oldStatus !== TaskStatus.ENABLED) {
      await this.scheduleTask(saved);
    } else if (updateDto.status === TaskStatus.DISABLED && oldStatus === TaskStatus.ENABLED) {
      this.stopTask(id);
    } else if (updateDto.cron && task.status === TaskStatus.ENABLED) {
      // cron 表达式变更，重新调度
      this.stopTask(id);
      await this.scheduleTask(saved);
    }

    return saved;
  }

  async remove(id: string): Promise<void> {
    const task = await this.findOne(id);
    this.stopTask(id);
    await this.taskRepository.remove(task);
  }

  async runOnce(id: string): Promise<TaskLog> {
    const task = await this.findOne(id);
    return this.executeTask(task);
  }

  async enable(id: string): Promise<Task> {
    return this.update(id, { status: TaskStatus.ENABLED });
  }

  async disable(id: string): Promise<Task> {
    return this.update(id, { status: TaskStatus.DISABLED });
  }

  async findLogs(query: QueryTaskLogDto) {
    const { page = 1, limit = 20, taskId } = query;
    const where: any = {};

    if (taskId) {
      where.taskId = taskId;
    }

    const [items, total] = await this.taskLogRepository.findAndCount({
      where,
      relations: ['task'],
      order: { executedAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      items,
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / limit),
    };
  }

  private async scheduleTask(task: Task): Promise<void> {
    if (!cron.validate(task.cron)) {
      console.error(`Invalid cron expression for task ${task.name}: ${task.cron}`);
      return;
    }

    const scheduledTask = cron.schedule(task.cron, async () => {
      await this.executeTask(task);
    });

    this.scheduledTasks.set(task.id, scheduledTask);
    console.log(`Scheduled task: ${task.name} (${task.cron})`);
  }

  private stopTask(taskId: string): void {
    const scheduledTask = this.scheduledTasks.get(taskId);
    if (scheduledTask) {
      scheduledTask.stop();
      this.scheduledTasks.delete(taskId);
    }
  }

  private async executeTask(task: Task): Promise<TaskLog> {
    const startTime = Date.now();
    let status = TaskLogStatus.SUCCESS;
    let result = '';
    let error = '';

    try {
      // 更新任务状态为运行中
      await this.taskRepository.update(task.id, { status: TaskStatus.RUNNING });

      // 解析并执行服务方法
      const [serviceName, methodName] = task.serviceMethod.split('.');
      const service = this.moduleRef.get(serviceName, { strict: false });

      if (service && typeof service[methodName] === 'function') {
        const params = task.params ? JSON.parse(task.params) : [];
        const res = await service[methodName](...(Array.isArray(params) ? params : [params]));
        result = JSON.stringify(res);
      } else {
        throw new Error(`Service method not found: ${task.serviceMethod}`);
      }
    } catch (e) {
      status = TaskLogStatus.FAILED;
      error = e.message;
    }

    const duration = Date.now() - startTime;

    // 更新任务信息
    await this.taskRepository.update(task.id, {
      status: TaskStatus.ENABLED,
      lastRunTime: new Date(),
      runCount: () => 'runCount + 1',
      lastResult: status === TaskLogStatus.SUCCESS ? 'Success' : error,
    });

    // 记录日志
    const log = this.taskLogRepository.create({
      taskId: task.id,
      status,
      result,
      error,
      duration,
    });

    return this.taskLogRepository.save(log);
  }
}
