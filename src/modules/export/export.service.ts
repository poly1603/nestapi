import { Injectable, Logger } from '@nestjs/common';
import * as ExcelJS from 'exceljs';
import { Response } from 'express';

export interface ExportColumn {
  header: string;
  key: string;
  width?: number;
  style?: Partial<ExcelJS.Style>;
}

@Injectable()
export class ExportService {
  private readonly logger = new Logger(ExportService.name);

  /**
   * 导出Excel文件
   */
  async exportToExcel(
    data: Record<string, any>[],
    columns: ExportColumn[],
    filename: string,
    res: Response,
  ): Promise<void> {
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'System';
    workbook.created = new Date();

    const worksheet = workbook.addWorksheet('Sheet1');

    // 设置列
    worksheet.columns = columns.map(col => ({
      header: col.header,
      key: col.key,
      width: col.width || 15,
    }));

    // 设置表头样式
    const headerRow = worksheet.getRow(1);
    headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    headerRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF4472C4' },
    };
    headerRow.alignment = { horizontal: 'center', vertical: 'middle' };
    headerRow.height = 25;

    // 添加数据
    data.forEach((item, index) => {
      const row = worksheet.addRow(item);
      // 交替行颜色
      if (index % 2 === 1) {
        row.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFF2F2F2' },
        };
      }
    });

    // 设置边框
    worksheet.eachRow((row, rowNumber) => {
      row.eachCell((cell) => {
        cell.border = {
          top: { style: 'thin' },
          left: { style: 'thin' },
          bottom: { style: 'thin' },
          right: { style: 'thin' },
        };
      });
    });

    // 设置响应头
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${encodeURIComponent(filename)}.xlsx"`,
    );

    // 写入响应
    await workbook.xlsx.write(res);
    res.end();

    this.logger.log(`Excel导出成功: ${filename}.xlsx, ${data.length}条记录`);
  }

  /**
   * 导出CSV文件
   */
  async exportToCsv(
    data: Record<string, any>[],
    columns: ExportColumn[],
    filename: string,
    res: Response,
  ): Promise<void> {
    // BOM头，解决Excel打开中文乱码
    const BOM = '\uFEFF';

    // 表头
    const headers = columns.map(col => col.header).join(',');

    // 数据行
    const rows = data.map(item => {
      return columns.map(col => {
        let value = item[col.key];
        if (value === null || value === undefined) {
          return '';
        }
        // 处理包含逗号、换行、双引号的值
        value = String(value);
        if (value.includes(',') || value.includes('\n') || value.includes('"')) {
          value = `"${value.replace(/"/g, '""')}"`;
        }
        return value;
      }).join(',');
    });

    const csv = BOM + headers + '\n' + rows.join('\n');

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${encodeURIComponent(filename)}.csv"`,
    );
    res.send(csv);

    this.logger.log(`CSV导出成功: ${filename}.csv, ${data.length}条记录`);
  }

  /**
   * 导出JSON文件
   */
  exportToJson(
    data: Record<string, any>[],
    filename: string,
    res: Response,
  ): void {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${encodeURIComponent(filename)}.json"`,
    );
    res.send(JSON.stringify(data, null, 2));

    this.logger.log(`JSON导出成功: ${filename}.json, ${data.length}条记录`);
  }

  /**
   * 导出带多个Sheet的Excel
   */
  async exportMultiSheetExcel(
    sheets: Array<{
      name: string;
      data: Record<string, any>[];
      columns: ExportColumn[];
    }>,
    filename: string,
    res: Response,
  ): Promise<void> {
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'System';
    workbook.created = new Date();

    for (const sheet of sheets) {
      const worksheet = workbook.addWorksheet(sheet.name);

      worksheet.columns = sheet.columns.map(col => ({
        header: col.header,
        key: col.key,
        width: col.width || 15,
      }));

      // 表头样式
      const headerRow = worksheet.getRow(1);
      headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      headerRow.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF4472C4' },
      };
      headerRow.alignment = { horizontal: 'center', vertical: 'middle' };
      headerRow.height = 25;

      // 添加数据
      sheet.data.forEach((item, index) => {
        const row = worksheet.addRow(item);
        if (index % 2 === 1) {
          row.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFF2F2F2' },
          };
        }
      });

      // 边框
      worksheet.eachRow((row) => {
        row.eachCell((cell) => {
          cell.border = {
            top: { style: 'thin' },
            left: { style: 'thin' },
            bottom: { style: 'thin' },
            right: { style: 'thin' },
          };
        });
      });
    }

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${encodeURIComponent(filename)}.xlsx"`,
    );

    await workbook.xlsx.write(res);
    res.end();

    this.logger.log(`多Sheet Excel导出成功: ${filename}.xlsx`);
  }

  /**
   * 生成Excel Buffer（用于邮件附件等）
   */
  async generateExcelBuffer(
    data: Record<string, any>[],
    columns: ExportColumn[],
  ): Promise<Buffer> {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Sheet1');

    worksheet.columns = columns.map(col => ({
      header: col.header,
      key: col.key,
      width: col.width || 15,
    }));

    const headerRow = worksheet.getRow(1);
    headerRow.font = { bold: true };

    data.forEach(item => worksheet.addRow(item));

    const buffer = await workbook.xlsx.writeBuffer();
    return Buffer.from(buffer);
  }

  /**
   * 解析Excel文件（用于导入）
   */
  async parseExcel(buffer: Buffer): Promise<Record<string, any>[]> {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(buffer as any);

    const worksheet = workbook.getWorksheet(1);
    if (!worksheet) {
      throw new Error('Excel文件为空');
    }

    const data: Record<string, any>[] = [];
    const headers: string[] = [];

    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber === 1) {
        // 第一行是表头
        row.eachCell((cell, colNumber) => {
          headers[colNumber] = String(cell.value || '');
        });
      } else {
        // 数据行
        const rowData: Record<string, any> = {};
        row.eachCell((cell, colNumber) => {
          const header = headers[colNumber];
          if (header) {
            rowData[header] = cell.value;
          }
        });
        data.push(rowData);
      }
    });

    return data;
  }
}
