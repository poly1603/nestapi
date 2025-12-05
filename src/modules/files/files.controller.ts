import {
  Controller,
  Post,
  Get,
  Delete,
  Param,
  Query,
  UseInterceptors,
  UploadedFile,
  UploadedFiles,
  Body,
  Res,
  UseGuards,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiConsumes, ApiBody, ApiBearerAuth } from '@nestjs/swagger';
import { Response } from 'express';
import { FilesService } from './files.service';
import { UploadFileDto, QueryFileDto } from './dto/upload-file.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('文件管理')
@Controller('files')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
export class FilesController {
  constructor(private readonly filesService: FilesService) { }

  @Post('upload')
  @ApiOperation({ summary: '上传单个文件' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary' },
        businessType: { type: 'string' },
        businessId: { type: 'string' },
        isPublic: { type: 'boolean' },
        remark: { type: 'string' },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @Body() uploadFileDto: UploadFileDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.filesService.upload(file, userId, uploadFileDto);
  }

  @Post('upload/multiple')
  @ApiOperation({ summary: '批量上传文件' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        files: { type: 'array', items: { type: 'string', format: 'binary' } },
        businessType: { type: 'string' },
        businessId: { type: 'string' },
        isPublic: { type: 'boolean' },
      },
    },
  })
  @UseInterceptors(FilesInterceptor('files', 10))
  async uploadFiles(
    @UploadedFiles() files: Express.Multer.File[],
    @Body() uploadFileDto: UploadFileDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.filesService.uploadMultiple(files, userId, uploadFileDto);
  }

  @Get()
  @ApiOperation({ summary: '获取文件列表' })
  async findAll(@Query() query: QueryFileDto) {
    return this.filesService.findAll(query);
  }

  @Get('statistics')
  @ApiOperation({ summary: '获取文件统计' })
  async getStatistics() {
    return this.filesService.getStatistics();
  }

  @Get(':id')
  @ApiOperation({ summary: '获取文件详情' })
  async findOne(@Param('id') id: string) {
    return this.filesService.findOne(id);
  }

  @Get(':id/download')
  @ApiOperation({ summary: '下载文件' })
  async download(@Param('id') id: string, @Res() res: Response) {
    const { buffer, file } = await this.filesService.getFileBuffer(id);
    res.set({
      'Content-Type': file.mimeType,
      'Content-Disposition': `attachment; filename="${encodeURIComponent(file.originalName)}"`,
      'Content-Length': buffer.length,
    });
    res.send(buffer);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除文件' })
  async remove(@Param('id') id: string) {
    await this.filesService.remove(id);
    return { message: '删除成功' };
  }
}
