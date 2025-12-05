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
import { DictionariesService } from './dictionaries.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Dictionary } from './entities/dictionary.entity';
import { DictionaryItem } from './entities/dictionary-item.entity';

@ApiTags('字典管理')
@Controller('dictionaries')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth('JWT-auth')
export class DictionariesController {
  constructor(private readonly dictionariesService: DictionariesService) { }

  // 字典操作
  @Post()
  @Roles('admin', 'super_admin')
  @ApiOperation({ summary: '创建字典' })
  create(@Body() createDto: Partial<Dictionary>) {
    return this.dictionariesService.createDictionary(createDto);
  }

  @Get()
  @ApiOperation({ summary: '获取字典列表' })
  findAll() {
    return this.dictionariesService.findAllDictionaries();
  }

  @Get(':id')
  @ApiOperation({ summary: '获取字典详情' })
  findOne(@Param('id') id: string) {
    return this.dictionariesService.findDictionaryById(id);
  }

  @Get('code/:code')
  @ApiOperation({ summary: '根据编码获取字典' })
  findByCode(@Param('code') code: string) {
    return this.dictionariesService.findDictionaryByCode(code);
  }

  @Patch(':id')
  @Roles('admin', 'super_admin')
  @ApiOperation({ summary: '更新字典' })
  update(@Param('id') id: string, @Body() updateDto: Partial<Dictionary>) {
    return this.dictionariesService.updateDictionary(id, updateDto);
  }

  @Delete(':id')
  @Roles('super_admin')
  @ApiOperation({ summary: '删除字典' })
  remove(@Param('id') id: string) {
    return this.dictionariesService.removeDictionary(id);
  }

  // 字典项操作
  @Post(':id/items')
  @Roles('admin', 'super_admin')
  @ApiOperation({ summary: '创建字典项' })
  createItem(@Param('id') dictionaryId: string, @Body() createDto: Partial<DictionaryItem>) {
    return this.dictionariesService.createItem({ ...createDto, dictionaryId });
  }

  @Get(':id/items')
  @ApiOperation({ summary: '获取字典项列表' })
  findItems(@Param('id') dictionaryId: string) {
    return this.dictionariesService.findItemsByDictionaryId(dictionaryId);
  }

  @Patch('items/:itemId')
  @Roles('admin', 'super_admin')
  @ApiOperation({ summary: '更新字典项' })
  updateItem(@Param('itemId') itemId: string, @Body() updateDto: Partial<DictionaryItem>) {
    return this.dictionariesService.updateItem(itemId, updateDto);
  }

  @Delete('items/:itemId')
  @Roles('super_admin')
  @ApiOperation({ summary: '删除字典项' })
  removeItem(@Param('itemId') itemId: string) {
    return this.dictionariesService.removeItem(itemId);
  }
}
