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
import { MenusService } from './menus.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Menu } from './entities/menu.entity';

@ApiTags('菜单管理')
@Controller('menus')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth('JWT-auth')
export class MenusController {
  constructor(private readonly menusService: MenusService) { }

  @Post()
  @Roles('super_admin')
  @ApiOperation({ summary: '创建菜单' })
  create(@Body() createMenuDto: Partial<Menu>) {
    return this.menusService.create(createMenuDto);
  }

  @Get()
  @ApiOperation({ summary: '获取菜单列表' })
  findAll() {
    return this.menusService.findAll();
  }

  @Get('tree')
  @ApiOperation({ summary: '获取菜单树' })
  findTree() {
    return this.menusService.findTree();
  }

  @Get(':id')
  @ApiOperation({ summary: '获取菜单详情' })
  findOne(@Param('id') id: string) {
    return this.menusService.findById(id);
  }

  @Patch(':id')
  @Roles('super_admin')
  @ApiOperation({ summary: '更新菜单' })
  update(@Param('id') id: string, @Body() updateMenuDto: Partial<Menu>) {
    return this.menusService.update(id, updateMenuDto);
  }

  @Delete(':id')
  @Roles('super_admin')
  @ApiOperation({ summary: '删除菜单' })
  remove(@Param('id') id: string) {
    return this.menusService.remove(id);
  }
}
