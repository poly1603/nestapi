import { Module, Global } from '@nestjs/common';
import { OnlineUsersController } from './online-users.controller';
import { OnlineUsersService } from './online-users.service';

@Global()
@Module({
  controllers: [OnlineUsersController],
  providers: [OnlineUsersService],
  exports: [OnlineUsersService],
})
export class OnlineUsersModule { }
