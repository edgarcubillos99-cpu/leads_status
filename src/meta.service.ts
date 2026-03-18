import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class MetaService {
  private readonly logger = new Logger(MetaService.name);
  private readonly metaApiUrl = 'https://graph.facebook.com/v19.0';

  constructor(private readonly httpService: HttpService) {}

  async updateLeadStatus(leadId: string, status: string): Promise<void> {
    const pixelId = process.env.META_PIXEL_ID;
    const accessToken = process.env.META_ACCESS_TOKEN;

    const eventPayload = {
      data: [
        {
          event_name: status === 'Contactado' ? 'Contact' : 'LeadUpdate',
          event_time: Math.floor(Date.now() / 1000),
          action_source: 'system_generated',
          user_data: {
            lead_id: leadId,
          },
          custom_data: {
            lead_status: status,
          },
        },
      ],
    };

    try {
      const url = `${this.metaApiUrl}/${pixelId}/events?access_token=${accessToken}`;

      const response = await firstValueFrom(
        this.httpService.post(url, eventPayload),
      );

      this.logger.log(
        `Evento CAPI registrado para el lead ${leadId}: ${JSON.stringify(response.data)}`,
      );
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: { message?: string } } }; message?: string };
      const metaError =
        err.response?.data?.error?.message || err.message;
      this.logger.error(
        `Error enviando estado a Meta (Lead ${leadId}): ${metaError}`,
      );
      throw new Error('No se pudo sincronizar el estado con Meta');
    }
  }
}
