import { Injectable } from '@nestjs/common';
import { access, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ActivityRepository } from './activity.repository';
import type { Prisma } from '../../generated/prisma/client';
import { Parent } from 'generated/prisma/browser';
import { MailService } from 'src/mail/mail.service';

@Injectable()
export class ActivityService {
  constructor(
    private readonly activityRepository: ActivityRepository,
    private mailService: MailService,
  ) { }

  async createActivity(activity: Prisma.ActivityUncheckedCreateInput) {
    const insertedActivity =
      await this.activityRepository.insertActivity(activity);

    const participants = await this.activityRepository.getLevelParticipands(
      insertedActivity.LevelId,
    );

    const parents: Parent[] = [];
    for (let i = 0; i < participants.length; i++) {
      const foundParent = await this.activityRepository.getParticipantParent(
        participants[i].id,
      );
      foundParent.forEach((parent) => parents.push(parent));
    }

    const date = this.formatDate(new Date(activity.startDate));
    const inviteText = activity.description;
    const signedUrl = '{{SIGNED_URL}}';
    const html = await this.renderInvitationTemplate({
      ACTIVITY_DATE: date,
      INVITE_TEXT: inviteText,
      SIGNED_URL: signedUrl,
    });
    const text = [
      'Neue Aktivität',
      '',
      `Datum: ${date}`,
      '',
      inviteText,
      '',
      `Zum Anmelden hier klicken: ${signedUrl}`,
    ].join('\n');

    for (let i = 0; i < parents.length; i++) {
      await this.mailService.sendMail(
        parents[i].email,
        process.env['MAIL_SUBJECT'] ?? 'Neue Aktivität',
        html,
        text,
      );
    }
  }

  private async renderInvitationTemplate(
    values: Record<string, string>,
  ): Promise<string> {
    const templatePaths = [
      join(__dirname, '../mail/templates/activity-invitation.html'),
      join(__dirname, '../../mail/templates/activity-invitation.html'),
    ];
    let templatePath: string | undefined;

    for (const candidate of templatePaths) {
      try {
        await access(candidate);
        templatePath = candidate;
        break;
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
          throw error;
        }
      }
    }

    if (!templatePath) {
      throw new Error('Activity invitation email template was not found');
    }

    let template = await readFile(templatePath, 'utf8');

    for (const [placeholder, value] of Object.entries(values)) {
      template = template.replace(
        new RegExp(`{{${placeholder}}}`, 'g'),
        this.escapeHtml(value).replace(/\n/g, '<br>'),
      );
    }

    return template;
  }

  private formatDate(date: Date): string {
    return new Intl.DateTimeFormat('de-CH', {
      dateStyle: 'full',
      timeStyle: 'short',
    }).format(date);
  }

  private escapeHtml(value: string): string {
    return value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
}
