import { Controller, Post, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import { CloudAdapter, loadAuthConfigFromEnv } from '@microsoft/agents-hosting';
import { TeamsBotService } from './teams-bot.service';

@Controller('api/messages')
export class BotController {
  private adapter: CloudAdapter;

  constructor(private readonly botService: TeamsBotService) {
    const authConfig = loadAuthConfigFromEnv();
    this.adapter = new CloudAdapter(authConfig);
  }

  @Post()
  async processMessage(@Req() req: Request, @Res() res: Response) {
    await this.adapter.process(req, res, async (context) => {
      await this.botService.run(context);
    });
  }
}