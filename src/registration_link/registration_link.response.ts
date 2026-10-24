import { ParticipantResponse } from '../participant/participant.response';

export class RegistrationLinkResponse {
  id!: string;
  createdAt!: Date;
  updatedAt!: Date;
  activityId!: string;
  parentId!: string;
  participands!: ParticipantResponse[];
}
