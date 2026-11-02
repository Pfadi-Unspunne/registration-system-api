import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { access, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ActivityRepository } from './activity.repository';
import type { Parent } from 'generated/prisma/browser';
import { MailService } from 'src/mail/mail.service';
import { RegistrationLinkService } from 'src/registration_link/registration_link.service';
import { CreateActivityPayload } from './activity.payload';
import { ConfigService } from '../config/config.service';

@Injectable()
export class ActivityService {
  constructor(
    private readonly activityRepository: ActivityRepository,
    private mailService: MailService,
    private readonly registrationLinkService: RegistrationLinkService,
    private readonly configService: ConfigService,
  ) { }

  async listActiveActivities() {
    return this.activityRepository.listActivActivities();
  }
  async listActivityParticipands(activityId: string) {
    const activity = await this.activityRepository.findByUuid(activityId);

    if (activity == null) {
      throw new NotFoundException(
        `No Activity with the id ${activityId} found`,
      );
    }

    return this.activityRepository.findActivityParticipands(activityId);
  }

  async createActivity(activity: CreateActivityPayload) {
    const [level, leader] = await Promise.all([
      this.activityRepository.findLevelById(activity.LevelId),
      this.activityRepository.findLeaderById(activity.leaderId),
    ]);

    if (level == null) {
      throw new NotFoundException(
        `Level with id "${activity.LevelId}" was not found`,
      );
    }

    if (leader == null) {
      throw new NotFoundException(
        `Leader with id "${activity.leaderId}" was not found`,
      );
    }

    if (leader.LevelId !== level.id) {
      throw new BadRequestException(
        'The selected leader is not assigned to the selected level',
      );
    }

    const insertedActivity =
      await this.activityRepository.insertActivity(activity);

    const participants = await this.activityRepository.getLevelParticipands(
      insertedActivity.LevelId,
    );

    const parents = new Map<string, Parent>();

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
      });
    }

    const date = this.formatDate(new Date(activity.startDate));
    const inviteText = activity.description;

    for (const [parentId, parent] of parents) {
      const registrationLink =
        await this.registrationLinkService.createRegistrationLink(
          parentId,
          insertedActivity.id,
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

      await this.mailService.sendMail(
        parent.email,
        this.configService.mailSubject,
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
      join(process.cwd(), 'src/mail/templates/activity-invitation.html'),
      join(process.cwd(), 'dist/src/mail/templates/activity-invitation.html'),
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
    return `${this.configService.registrationBaseUrl.replace(/\/$/, '')}/${encodeURIComponent(registrationLinkId)}`;
  }
}
