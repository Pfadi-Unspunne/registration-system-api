import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { access, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ActivityRepository } from 'src/database/repository/activity.repository';
import { ActivityParticipantRepository } from 'src/database/repository/activity_participant.repository';
import { LeaderRepository } from 'src/database/repository/leader.repository';
import { LevelRepository } from 'src/database/repository/level.repository';
import { ParentRepository } from 'src/database/repository/parent.repository';
import { ParticipantRepository } from 'src/database/repository/participant.repository';
import { MailService } from 'src/utils/mail/mail.service';
import { RegistrationLinkService } from 'src/api/service/registration_link.service';
import {
  CreateActivityPayload,
  UpdateActivityPayload,
} from 'src/api/payload/activity.payload';
import type { Prisma } from 'src/generated/prisma/client';
import { ConfigService } from 'src/config/config.service';

@Injectable()
export class ActivityService {
  constructor(
    private readonly activityRepository: ActivityRepository,
    private readonly activityParticipantRepository: ActivityParticipantRepository,
    private readonly leaderRepository: LeaderRepository,
    private readonly levelRepository: LevelRepository,
    private readonly parentRepository: ParentRepository,
    private readonly participantRepository: ParticipantRepository,
    private mailService: MailService,
    private readonly registrationLinkService: RegistrationLinkService,
    private readonly configService: ConfigService,
  ) {}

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

    const participants =
      await this.activityParticipantRepository.findByActivityId(activityId);

    return (
      participants?.map(({ participand, registerd, comment }) => {
        const { person, ...participant } = participand;
        return {
          ...participant,
          name: person.name,
          lastName: person.lastName,
          email: person.email,
          registered: registerd,
          comment,
        };
      }) ?? []
    );
  }

  async createActivity(activity: CreateActivityPayload) {
    const [level, leader] = await Promise.all([
      activity.LevelId
        ? this.levelRepository.findByUuid(activity.LevelId)
        : Promise.resolve(null),
      this.leaderRepository.findByUuid(activity.leaderId),
    ]);

    if (activity.LevelId && level == null) {
      throw new NotFoundException(
        `Level with id "${activity.LevelId}" was not found`,
      );
    }

    if (leader == null) {
      throw new NotFoundException(
        `Leader with id "${activity.leaderId}" was not found`,
      );
    }

    if (level && leader.LevelId !== level.id) {
      throw new BadRequestException(
        'The selected leader is not assigned to the selected level',
      );
    }

    if (!activity.LevelId && !activity.participantIds?.length) {
      throw new BadRequestException(
        'Either LevelId or at least one participantId must be provided',
      );
    }

    const participants = activity.participantIds
      ? await Promise.all(
          activity.participantIds.map((participantId) =>
            this.participantRepository.findByUuid(participantId),
          ),
        )
      : await this.participantRepository.findByLevelId(activity.LevelId!);

    const missingParticipantIndex = participants.findIndex(
      (participant) => participant == null,
    );
    if (missingParticipantIndex !== -1) {
      throw new NotFoundException(
        `Participant with id "${activity.participantIds![missingParticipantIndex]}" was not found`,
      );
    }
    const validParticipants = participants.filter(
      (participant): participant is NonNullable<typeof participant> =>
        participant !== null,
    );

    const insertedActivity = await this.activityRepository.insertActivity({
      name: activity.name,
      description: activity.description,
      startDate: activity.startDate,
      endDate: activity.endDate,
      leader: {
        connect: { id: activity.leaderId },
      },
      ...(activity.LevelId
        ? {
            level: {
              connect: { id: activity.LevelId },
            },
          }
        : {}),
    });

    const participantIds: string[] = [];

    for (let i = 0; i < validParticipants.length; i++) {
      await this.activityParticipantRepository.create(
        insertedActivity.id,
        validParticipants[i].id,
      );
      participantIds.push(validParticipants[i].id);
    }

    const parents =
      await this.parentRepository.findByParticipantIds(participantIds);

    const date = this.formatDate(new Date(activity.startDate));
    const inviteText = activity.description;

    for (const parent of parents) {
      const registrationLink =
        await this.registrationLinkService.createRegistrationLink(
          parent.id,
          insertedActivity.id,
        );
      const registrationUrl = this.buildRegistrationUrl(registrationLink);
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
        parent.person.email,
        this.configService.mailSubject,
        html,
        text,
      );
    }

    return insertedActivity;
  }

  async updateActivity(id: string, payload: UpdateActivityPayload) {
    const activity = await this.activityRepository.findByUuid(id);
    if (activity == null) {
      throw new NotFoundException(`No Activity with the id ${id} found`);
    }

    const startDate = payload.startDate ?? activity.startDate;
    const endDate = payload.endDate ?? activity.endDate;
    if (startDate > endDate) {
      throw new BadRequestException('startDate must be before endDate');
    }

    const updateData: Prisma.ActivityUpdateInput = {};
    if (payload.name != null) updateData.name = payload.name;
    if (payload.description != null) {
      updateData.description = payload.description;
    }
    if (payload.startDate != null) updateData.startDate = payload.startDate;
    if (payload.endDate != null) updateData.endDate = payload.endDate;

    return this.activityRepository.updateActivity(id, updateData);
  }

  async deleteActivity(id: string): Promise<void> {
    const activity = await this.activityRepository.findByUuid(id);
    if (activity == null) {
      throw new NotFoundException(`No Activity with the id ${id} found`);
    }

    await this.activityRepository.deleteActivity(id);
  }

  private async renderInvitationTemplate(
    values: Record<string, string>,
  ): Promise<string> {
    const templatePaths = [
      join(__dirname, '../utils/mail/templates/activity-invitation.html'),
      join(__dirname, '../../utils/mail/templates/activity-invitation.html'),
      join(process.cwd(), 'src/utils/mail/templates/activity-invitation.html'),
      join(
        process.cwd(),
        'dist/src/utils/mail/templates/activity-invitation.html',
      ),
      join(process.cwd(), 'dist/utils/mail/templates/activity-invitation.html'),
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
