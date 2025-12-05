import { Module, Global } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ApiLogsService } from './api-logs.service';
import { ApiLogsController } from './api-logs.controller';
import { ApiLog } from './entities/api-log.entity';
import { ApiLogsInterceptor } from './api-logs.interceptor';

@Global()
@Module({
  imports: [TypeOrmModule.forFeature([ApiLog])],
  controllers: [ApiLogsController],
  providers: [ApiLogsService, ApiLogsInterceptor],
  exports: [ApiLogsService, ApiLogsInterceptor],
})
export class ApiLogsModule { }
