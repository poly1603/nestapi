import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { TasksService } from './tasks.service';
import { CreateTaskDto, UpdateTaskDto, QueryTaskDto, QueryTaskLogDto } from './dto/task.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('定时任务')
@Controller('tasks')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('super_admin')
@ApiBearerAuth('JWT-auth')
export class TasksController {
  constructor(private readonly tasksService: TasksService) { }

  @Post()
  @ApiOperation({ summary: '创建定时任务' })
  async create(@Body() createDto: CreateTaskDto) {
    return this.tasksService.create(createDto);
  }

  @Get()
  @ApiOperation({ summary: '获取任务列表' })
  async findAll(@Query() query: QueryTaskDto) {
    return this.tasksService.findAll(query);
  }

  @Get('logs')
  @ApiOperation({ summary: '获取任务执行日志' })
  async findLogs(@Query() query: QueryTaskLogDto) {
    return this.tasksService.findLogs(query);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取任务详情' })
  async findOne(@Param('id') id: string) {
    return this.tasksService.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新任务' })
  async update(@Param('id') id: string, @Body() updateDto: UpdateTaskDto) {
    return this.tasksService.update(id, updateDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除任务' })
  async remove(@Param('id') id: string) {
    await this.tasksService.remove(id);
    return { message: '删除成功' };
  }

  @Post(':id/run')
  @ApiOperation({ summary: '立即执行任务' })
  async runOnce(@Param('id') id: string) {
    return this.tasksService.runOnce(id);
  }

  @Post(':id/enable')
  @ApiOperation({ summary: '启用任务' })
  async enable(@Param('id') id: string) {
    return this.tasksService.enable(id);
  }

  @Post(':id/disable')
  @ApiOperation({ summary: '禁用任务' })
  async disable(@Param('id') id: string) {
    return this.tasksService.disable(id);
  }
}
