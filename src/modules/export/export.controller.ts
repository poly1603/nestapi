import { Controller, Post, Body, Res, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { Response } from 'express';
import { ExportService, ExportColumn } from './export.service';

@ApiTags('数据导出')
@ApiBearerAuth()
@Controller('export')
export class ExportController {
  constructor(private readonly exportService: ExportService) { }

  @Post('excel')
  @ApiOperation({ summary: '导出Excel' })
  async exportExcel(
    @Body() body: { data: Record<string, any>[]; columns: ExportColumn[]; filename: string },
    @Res() res: Response,
  ) {
    await this.exportService.exportToExcel(body.data, body.columns, body.filename, res);
  }

  @Post('csv')
  @ApiOperation({ summary: '导出CSV' })
  async exportCsv(
    @Body() body: { data: Record<string, any>[]; columns: ExportColumn[]; filename: string },
    @Res() res: Response,
  ) {
    await this.exportService.exportToCsv(body.data, body.columns, body.filename, res);
  }

  @Post('json')
  @ApiOperation({ summary: '导出JSON' })
  exportJson(
    @Body() body: { data: Record<string, any>[]; filename: string },
    @Res() res: Response,
  ) {
    this.exportService.exportToJson(body.data, body.filename, res);
  }

  @Post('parse-excel')
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: '解析Excel文件' })
  async parseExcel(@UploadedFile() file: Express.Multer.File) {
    const data = await this.exportService.parseExcel(file.buffer);
    return { code: 200, message: '解析成功', data: { rows: data.length, data } };
  }
}
