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
import { ConfigsService } from './configs.service';
import { CreateConfigDto, UpdateConfigDto, QueryConfigDto, BatchUpdateConfigDto } from './dto/config.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('系统配置')
@Controller('configs')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
export class ConfigsController {
  constructor(private readonly configsService: ConfigsService) { }

  @Post()
  @UseGuards(RolesGuard)
  @Roles('super_admin')
  @ApiOperation({ summary: '创建配置' })
  async create(@Body() createDto: CreateConfigDto) {
    return this.configsService.create(createDto);
  }

  @Get()
  @ApiOperation({ summary: '获取配置列表' })
  async findAll(@Query() query: QueryConfigDto) {
    return this.configsService.findAll(query);
  }

  @Get('groups')
  @ApiOperation({ summary: '获取配置分组' })
  async getGroups() {
    return this.configsService.getGroups();
  }

  @Get('group/:group')
  @ApiOperation({ summary: '按分组获取配置' })
  async getByGroup(@Param('group') group: string) {
    return this.configsService.getByGroup(group);
  }

  @Get(':key')
  @ApiOperation({ summary: '获取单个配置' })
  async findByKey(@Param('key') key: string) {
    return this.configsService.findByKey(key);
  }

  @Get(':key/value')
  @ApiOperation({ summary: '获取配置值' })
  async getValue(@Param('key') key: string) {
    const value = await this.configsService.getValue(key);
    return { key, value };
  }

  @Put('batch')
  @UseGuards(RolesGuard)
  @Roles('admin', 'super_admin')
  @ApiOperation({ summary: '批量更新配置' })
  async batchUpdate(@Body() batchDto: BatchUpdateConfigDto) {
    await this.configsService.batchUpdate(batchDto);
    return { message: '更新成功' };
  }

  @Put(':key')
  @UseGuards(RolesGuard)
  @Roles('admin', 'super_admin')
  @ApiOperation({ summary: '更新配置' })
  async update(@Param('key') key: string, @Body() updateDto: UpdateConfigDto) {
    return this.configsService.update(key, updateDto);
  }

  @Delete(':key')
  @UseGuards(RolesGuard)
  @Roles('super_admin')
  @ApiOperation({ summary: '删除配置' })
  async remove(@Param('key') key: string) {
    await this.configsService.remove(key);
    return { message: '删除成功' };
  }

  @Post('refresh-cache')
  @UseGuards(RolesGuard)
  @Roles('super_admin')
  @ApiOperation({ summary: '刷新配置缓存' })
  async refreshCache() {
    await this.configsService.refreshCache();
    return { message: '缓存已刷新' };
  }
}
