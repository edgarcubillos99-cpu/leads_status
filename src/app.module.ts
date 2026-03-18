import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HttpModule } from '@nestjs/axios';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { BotController } from './bot.controller';
import { TeamsBotService } from './teams-bot.service';
import { MetaService } from './meta.service';

@Module({
  imports: [HttpModule, ConfigModule.forRoot()],
  controllers: [AppController, BotController],
  providers: [AppService, TeamsBotService, MetaService],
})
export class AppModule {}
