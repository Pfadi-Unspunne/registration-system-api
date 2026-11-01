import { ParticipantResponse } from '../participant/participant.response';
import { ParentResponse } from 'src/parent/parent.response';
import { ActivityResponse } from 'src/activity/activity.response';

export class RegistrationLinkResponse {
  id!: string;
  createdAt!: Date;
  updatedAt!: Date;
  participands!: ParticipantResponse[];
  parent!: ParentResponse;
  activity!: ActivityResponse;
}
