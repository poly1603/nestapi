import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OAuthService } from './oauth.service';
import { OAuthController } from './oauth.controller';
import { OAuthUser } from './entities/oauth-user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([OAuthUser])],
  controllers: [OAuthController],
  providers: [OAuthService],
  exports: [OAuthService],
})
export class OAuthModule { }
