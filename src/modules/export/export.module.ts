import { Module, Global } from '@nestjs/common';
import { ExportService } from './export.service';
import { ExportController } from './export.controller';

@Global()
@Module({
  controllers: [ExportController],
  providers: [ExportService],
  exports: [ExportService],
})
export class ExportModule { }
