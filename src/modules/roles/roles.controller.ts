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
import { RolesService } from './roles.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from './entities/role.entity';

@ApiTags('角色管理')
@Controller('roles')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth('JWT-auth')
export class RolesController {
  constructor(private readonly rolesService: RolesService) { }

  @Post()
  @Roles('super_admin')
  @ApiOperation({ summary: '创建角色' })
  create(@Body() createRoleDto: Partial<Role>) {
    return this.rolesService.create(createRoleDto);
  }

  @Get()
  @ApiOperation({ summary: '获取角色列表' })
  findAll() {
    return this.rolesService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: '获取角色详情' })
  findOne(@Param('id') id: string) {
    return this.rolesService.findById(id);
  }

  @Patch(':id')
  @Roles('super_admin')
  @ApiOperation({ summary: '更新角色' })
  update(@Param('id') id: string, @Body() updateRoleDto: Partial<Role>) {
    return this.rolesService.update(id, updateRoleDto);
  }

  @Delete(':id')
  @Roles('super_admin')
  @ApiOperation({ summary: '删除角色' })
  remove(@Param('id') id: string) {
    return this.rolesService.remove(id);
  }

  @Post(':id/permissions')
  @Roles('super_admin')
  @ApiOperation({ summary: '分配权限' })
  assignPermissions(@Param('id') id: string, @Body('permissionIds') permissionIds: string[]) {
    return this.rolesService.assignPermissions(id, permissionIds);
  }

  @Post(':id/menus')
  @Roles('super_admin')
  @ApiOperation({ summary: '分配菜单' })
  assignMenus(@Param('id') id: string, @Body('menuIds') menuIds: string[]) {
    return this.rolesService.assignMenus(id, menuIds);
  }
}
