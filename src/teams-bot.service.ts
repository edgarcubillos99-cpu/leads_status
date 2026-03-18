import { Injectable } from '@nestjs/common';
import {
  AgentApplication,
  TurnContext,
  TurnState,
} from '@microsoft/agents-hosting';
import { Activity, ActivityTypes } from '@microsoft/agents-activity';
import { MetaService } from './meta.service';

type SubmitValue = {
  action?: string;
  status?: string;
  leadId?: string;
};

@Injectable()
export class TeamsBotService extends AgentApplication<TurnState> {
  constructor(private readonly metaService: MetaService) {
    super();

    this.onActivity(ActivityTypes.Message, async (context: TurnContext) => {
      const text = context.activity.text
        ? context.activity.text.trim().toLowerCase()
        : '';
      const value = context.activity.value as SubmitValue | undefined;

      if (text.startsWith('actualizar lead')) {
        // Extraemos lo que venga después de "actualizar lead"
        const leadIdDinamico = text.replace('actualizar lead', '').trim();

        if (!leadIdDinamico) {
          await context.sendActivity('Por favor, indica el ID del lead. Ejemplo: "actualizar lead 12345"');
          return;
        }

        const cardJson = this.createAdaptiveCard(leadIdDinamico);

        await context.sendActivity({
          type: ActivityTypes.Message,
          attachments: [
            {
              contentType: 'application/vnd.microsoft.card.adaptive',
              content: cardJson,
            },
          ],
        } as Activity);
      } else if (value?.action === 'update_status') {
        const { status, leadId } = value;

        try {
          await this.metaService.updateLeadStatus(leadId!, status!);
          await context.sendActivity(
            `✅ Estado del lead **${leadId}** actualizado a: **${status}**.`,
          );
        } catch {
          await context.sendActivity(
            `❌ Hubo un problema comunicándose con Meta para el lead ${leadId}. Revisa los logs de NestJS.`,
          );
        }
      }
    });
  }

  private createAdaptiveCard(leadId: string) {
    return {
      $schema: 'http://adaptivecards.io/schemas/adaptive-card.json',
      type: 'AdaptiveCard',
      version: '1.4',
      body: [
        {
          type: 'TextBlock',
          text: `Gestión de Lead: ${leadId}`,
          weight: 'Bolder',
          size: 'Medium',
        },
        {
          type: 'TextBlock',
          text: 'Selecciona el resultado de la gestión:',
          wrap: true,
        },
      ],
      actions: [
        {
          type: 'Action.Submit',
          title: '📞 Contactado',
          data: { action: 'update_status', status: 'Contactado', leadId },
        },
        {
          type: 'Action.Submit',
          title: '🚫 Sin Cobertura',
          data: { action: 'update_status', status: 'Sin Cobertura', leadId },
        },
        {
          type: 'Action.Submit',
          title: '⏳ Por Contactar',
          data: { action: 'update_status', status: 'Por Contactar', leadId },
        },
      ],
    };
  }
}
