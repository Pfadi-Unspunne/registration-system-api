import { Injectable } from '@nestjs/common';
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

    for (let i = 0; i < parents.length; i++) {
      this.mailService.sendMail(parents[i].email);
    }
  }
}
