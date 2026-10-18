import { Injectable } from '@nestjs/common';
import { access, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ActivityRepository } from './activity.repository';
import type { Prisma } from '../../generated/prisma/client';
import type { Parent } from 'generated/prisma/browser';
import { MailService } from 'src/mail/mail.service';

@Injectable()
export class ActivityService {
  constructor(
    private readonly activityRepository: ActivityRepository,
    private mailService: MailService,
  ) {}

  async createActivity(activity: Prisma.ActivityUncheckedCreateInput) {
    const insertedActivity =
      await this.activityRepository.insertActivity(activity);

    const participants = await this.activityRepository.getLevelParticipands(
      insertedActivity.LevelId,
    );

    const parents = new Map<string, Parent>();
    const participantIdsByParent = new Map<string, string[]>();

    for (let i = 0; i < participants.length; i++) {
      await this.activityRepository.createParticipandActivity(
        participants[i].id,
        insertedActivity.id,
      );

      const foundParent = await this.activityRepository.getParticipantParent(
        participants[i].id,
      );

      foundParent.forEach((parent) => {
        parents.set(parent.id, parent);
        const participantIds = participantIdsByParent.get(parent.id) ?? [];
        if (!participantIds.includes(participants[i].id)) {
          participantIds.push(participants[i].id);
        }
        participantIdsByParent.set(parent.id, participantIds);
      });
    }

    const date = this.formatDate(new Date(activity.startDate));
    const inviteText = activity.description;

    for (const [parentId, participantIds] of participantIdsByParent) {
      const registrationLink = await this.generateRegistrationLink(
        insertedActivity.id,
        participantIds,
        parentId,
      );
      const registrationUrl = this.buildRegistrationUrl(registrationLink.id);
      const html = await this.renderInvitationTemplate({
        ACTIVITY_DATE: date,
        INVITE_TEXT: inviteText,
        SIGNED_URL: registrationUrl,
      });
      const text = [
        'Neue Aktivität',
        '',
        `Datum: ${date}`,
        '',
        inviteText,
        '',
        `Zum Anmelden hier klicken: ${registrationUrl}`,
      ].join('\n');

      const parent = parents.get(parentId);
      if (!parent) {
        throw new Error(`Parent ${parentId} was not found`);
      }

      await this.mailService.sendMail(
        parent.email,
        process.env['MAIL_SUBJECT'] ?? 'Neue Aktivität',
        html,
        text,
      );
    }

    return insertedActivity;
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

  private buildRegistrationUrl(registrationLinkId: string): string {
    const baseUrl = process.env['REGISTRATION_BASE_URL'];

    if (!baseUrl) {
      throw new Error('REGISTRATION_BASE_URL is required');
    }

    return `${baseUrl.replace(/\/$/, '')}/registration/${encodeURIComponent(registrationLinkId)}`;
  }

  async generateRegistrationLink(
    activityId: string,
    participandIds: string[],
    parentId: string,
  ) {
    return this.activityRepository.createRegistrationLink(
      participandIds,
      activityId,
      parentId,
    );
  }
}
