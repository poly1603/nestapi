import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { DepartmentsService } from './departments.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Department } from './entities/department.entity';

@ApiTags('部门管理')
@Controller('departments')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth('JWT-auth')
export class DepartmentsController {
  constructor(private readonly departmentsService: DepartmentsService) { }

  @Post()
  @Roles('admin', 'super_admin')
  @ApiOperation({ summary: '创建部门' })
  create(@Body() createDepartmentDto: Partial<Department>) {
    return this.departmentsService.create(createDepartmentDto);
  }

  @Get()
  @ApiOperation({ summary: '获取部门列表' })
  findAll() {
    return this.departmentsService.findAll();
  }

  @Get('tree')
  @ApiOperation({ summary: '获取部门树' })
  findTree() {
    return this.departmentsService.findTree();
  }

  @Get(':id')
  @ApiOperation({ summary: '获取部门详情' })
  findOne(@Param('id') id: string) {
    return this.departmentsService.findById(id);
  }

  @Patch(':id')
  @Roles('admin', 'super_admin')
  @ApiOperation({ summary: '更新部门' })
  update(@Param('id') id: string, @Body() updateDepartmentDto: Partial<Department>) {
    return this.departmentsService.update(id, updateDepartmentDto);
  }

  @Delete(':id')
  @Roles('super_admin')
  @ApiOperation({ summary: '删除部门' })
  remove(@Param('id') id: string) {
    return this.departmentsService.remove(id);
  }
}
